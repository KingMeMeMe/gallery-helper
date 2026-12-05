// CODED BY KINGMEMEME/MONKEYKENG, 2026



// "callImage" and "removeimage" code originally inspired by IMGENAME on neocities
// https://imgename.neocities.org/guides/misc-guides#javascript
// then i made a whoooooooooole lotta edits 

const imageview = document.getElementById('image-view');
const prevbtn = document.getElementById('prev-btn');
const nextbtn = document.getElementById('next-btn');
var currentimg_id = undefined;

const infocontainer = document.getElementById('image-view-info-container');
const infoblurb = document.getElementById('image-view-info');

const altimgbtncontainer = document.getElementById('alt-image-btn-container');


//keyboard shortcuts
document.addEventListener("keydown", function(e) {
  //exit focused image
  if ((e.key === "Escape") || (e.key === "Esc") || (e.keyCode == 27)) {
     if (document.getElementById('help_container').style.display == 'flex') {
        document.getElementById('help_container').style.display = 'none';
      } else{
        removeimage();
     } 
  }
  //prev image
  if ((e.key === "ArrowLeft") || (e.keyCode == 37)) {
    prevnext('prev-btn');
  }
  //next image
  if ((e.key === "ArrowRight") || (e.keyCode == 39)) {
    prevnext('next-btn');
  }

  //toggle description visibility
  if ((e.key === "KeyD") || (e.keyCode == 68)) {
    toggleInfo();
  }

  //click using Space or Enter
  if (((e.key === 'Space') || (e.keyCode == 32) )|| ((e.key === 'Enter') || (e.keyCode == 13))) {
    e.preventDefault();
    document.activeElement.click();
  }

  //scroll to top
  if ((e.key === "KeyT") || (e.keyCode == 84)) {
    scrollTo(0,0);
    document.getElementById('back_button_container').focus();
  }

  //select alternate image
  if ((e.keyCode >= 49) && (e.keyCode <= 57)){
    let possibleAlts = altimgbtncontainer.getElementsByClassName('alt-img-btn');
    let numOfBtn = possibleAlts.length;
    let numOfKey = e.keyCode - 48;

    if ((numOfBtn > 0) && (numOfKey <= numOfBtn)){
      possibleAlts[numOfKey-1].click();
    }
  }
  
})

//make loading animation disappear when loaded
// "500" is time in milliseconds (roughly half a second), but you can change it 
function loaded() {
  setTimeout(function() {document.getElementById('loader').style.display='none';}, 500)
  
}

function createImgDiv(filetyp, imgsrc, imgalt) {
    let imgdiv = null;
    if ((filetyp == 'png') || (filetyp == 'jpg') || (filetyp == 'jpeg') || (filetyp == 'gif')) {
      imgdiv = document.createElement("img");
      imgdiv.setAttribute('onload', 'loaded();');
    }
    else if (filetyp == 'pdf') {
      imgdiv = document.createElement("embed");
      imgdiv.setAttribute('type', 'application/pdf');
      imgdiv.style.height = '100vh';
      imgdiv.style.width = '65vw';
      imgdiv.setAttribute('onload', 'loaded();');
      imgsrc = imgsrc.concat('#toolbar=0&page=1&view=FitH');
    }
    else if ((filetyp == 'mp4') || (filetyp == 'mov')) {
      imgdiv = document.createElement("video");
      imgdiv.setAttribute('type', `video/${filetyp}`);
      imgdiv.controls = "controls";
      imgdiv.setAttribute('onload', 'loaded();');
    }
    else {
      imgdiv = document.createElement("iframe");
      imgdiv.style.width = '90vw';
      imgdiv.style.height = '95vh';
      imgdiv.setAttribute('onload', 'this.contentWindow.focus(); loaded();');
    }

    imgdiv.src = imgsrc;
    imgdiv.setAttribute('alt', imgalt);
    imgdiv.setAttribute('id', 'displayed-image');
    
    return imgdiv;
}

function switchImage(newtyp, imgsrc, imgalt) {
  loader.style.display = 'flex';

  let elementRemoved = document.getElementById('displayed-image');
  let extensionpos = elementRemoved.src.lastIndexOf('.')+1
  let currenttyp = elementRemoved.src.substring(extensionpos);

  if ((currenttyp < newtyp) || (currenttyp > newtyp)) {
    elementRemoved.parentNode.removeChild(elementRemoved);

    imageview.appendChild(createImgDiv(newtyp, imgsrc, imgalt));
  } 
  else {
    document.getElementById('displayed-image').src = imgsrc;
    document.getElementById('displayed-image').setAttribute('alt', imgalt);
  }

}

function showAlt(newbtnid, imgsrc, imgalt) {
  let prevfocus = altimgbtncontainer.getElementsByClassName('img-selected')[0];
  prevfocus.classList.remove('img-selected');
  
  let newfocus = document.getElementById(newbtnid);
  newfocus.classList.add('img-selected');

  let extensionpos = imgsrc.lastIndexOf('.')+1
  switchImage(imgsrc.substring(extensionpos), imgsrc, imgalt);
}

function allHidden(imgid, prevnext) {
  if (prevnext == 'next') {
    var elems = document.querySelectorAll(`#${imgid} ~ .galimg`);
    for (var i = 0; i < elems.length; i++) {
      if (elems[i].style.display != 'none') {
        return false;
      }
    }
  }
  if (prevnext == 'prev') {
    let currimg = document.getElementById(imgid).previousElementSibling;
    while (currimg.previousElementSibling != null){
      
      if (currimg.style.display != 'none') {
        return false;
      }
      currimg = currimg.previousElementSibling;
    }
  }
  
  return true;
}

function createAltImgs(currentimg, imgsrc, imgalt) {
  let altimgs = currentimg.getElementsByClassName('galimg_alt');
  if (altimgs.length > 0) {

    let origimgbtn = document.createElement('div');
    origimgbtn.classList.add('alt-img-btn', 'img-selected');
    origimgbtn.setAttribute('id', 'altimgbtn_main');
    if ((currentimg.dataset.btnlabel != '') && (currentimg.dataset.btnlabel != undefined) ){
      origimgbtn.innerHTML = currentimg.dataset.btnlabel;
    }
    else {
      origimgbtn.innerHTML = "Main Image";
    }

    origimgbtn.setAttribute('onclick', `showAlt('altimgbtn_main', '${imgsrc}', '${imgalt}')`);

    altimgbtncontainer.appendChild(origimgbtn);

    for (var i = 0; i < altimgs.length; i++) {
      let altimgbtn = document.createElement('div');
      altimgbtn.classList.add('alt-img-btn');
      let num = i + 1;
      altimgbtn.setAttribute('id', `altimgbtn_${num}`);
      if ((altimgs[i].dataset.btnlabel != '') && (altimgs[i].dataset.btnlabel != undefined)) {
        altimgbtn.innerHTML = altimgs[i].dataset.btnlabel;
      }
      else {
        altimgbtn.innerHTML = `Alt #${num}`;
      }

      let alt_text = altimgs[i].getAttribute('alt');
      if (alt_text === undefined){
        alt_text = altimgs[i].dataset.alt;
        
        if (alt_text === undefined){
          alt_text = "alt text unavailable"
        }
      }

      altimgbtn.setAttribute('onclick', `showAlt('altimgbtn_${num}', '${altimgs[i].src}', '${altimgs[i].getAttribute('alt')}')`);

      altimgbtncontainer.appendChild(altimgbtn);
    }
  }
}

function callImage(imgsrc, imgid, imgalt) {
  document.getElementById('scroll_up_btn').style.display = 'none';
  
  let loader = document.createElement('div');
  loader.setAttribute('id', 'loader');
  imageview.appendChild(loader);

  //update currentimg_id
  currentimg_id = imgid;
  let currentimg = document.getElementById(imgid);

  //set current image
  let extensionpos = imgsrc.lastIndexOf('.')+1
  imageview.appendChild(createImgDiv(imgsrc.substring(extensionpos), imgsrc, imgalt));

  //set current blurb
  infoblurb.innerHTML = currentimg.firstChild.innerHTML;

  //set up alternate images
  createAltImgs(currentimg, imgsrc, imgalt);
  
  //make overlay visible
  imageview.style.display = 'flex';

  //check if there are images before or after
  if ((currentimg.previousElementSibling.previousElementSibling == null) || (allHidden(currentimg_id, 'prev'))) {
    prevbtn.style.display = 'none';
  }
  if ((currentimg.nextElementSibling == null) || (allHidden(currentimg_id, 'next'))) {
    nextbtn.style.display = 'none';
  }

  //add current entry to url
  let url = new URL(window.location.href); 
  url.searchParams.set('id',currentimg_id);
  window.history.replaceState( null, '', url);

}

function removeimage() {
  if (currentimg_id == undefined) {
    return;
  }

  altimgbtncontainer.textContent = '';

  let loaderRemoved = document.getElementById('loader');
  loaderRemoved.parentNode.removeChild(loaderRemoved);

  //hide img
  let elementRemoved = document.getElementById('displayed-image');
  elementRemoved.parentNode.removeChild(elementRemoved);
  
  //set stuff to default

  prevbtn.style.display = 'flex';
  nextbtn.style.display = 'flex';
  imageview.style.display = 'none';
  infoblurb.innerHTML = '';

  currentimg_id = undefined;
  infocontainer.style.bottom = "-43vh";
  console.log(currentimg_id);

 if ((document.body.scrollTop > 500) || (document.documentElement.scrollTop > 500)) {
    document.getElementById('scroll_up_btn').style.display = 'block';
  } 

  let url = new URL(window.location.href); 
  url.searchParams.delete('id');
  window.history.replaceState( null, '', url);
}


//show info board
// "43vh" is the height of the hidden info board in the basic included css
// if you its height, you should change it here
function toggleInfo() {
  if (infocontainer.style.bottom == "-43vh") {
    infocontainer.style.bottom = "0vh";
  }
  else {
    infocontainer.style.bottom = "-43vh";
  }
}

//show prev or next img
function prevnext(btn) {
  altimgbtncontainer.textContent = '';

  let currentimg = document.getElementById(currentimg_id);

  
  if (btn == 'prev-btn'){
    //show nextbtn if hidden
    if (nextbtn.style.display != 'flex') {
      nextbtn.style.display = 'flex';
    }
  
    //get prev element
    goalimg = currentimg.previousElementSibling;
    while (goalimg.style.display == 'none') {
      goalimg = goalimg.previousElementSibling;
    }
    currentimg_id = goalimg.id;

    //hide nexbtn if no element exists before
    if ((goalimg.previousElementSibling.previousElementSibling == null) || (allHidden(goalimg.id, 'prev'))) {
      prevbtn.style.display = 'none';
    }
  }
  
  else {
    //show prevbtn if hidden
    if (prevbtn.style.display != 'flex') {
      prevbtn.style.display = 'flex';
    }

    //get next element
    goalimg = currentimg.nextElementSibling;
    while (goalimg.style.display == 'none') {
      goalimg = goalimg.nextElementSibling;
    }
    currentimg_id = goalimg.id;

    //hide nextbtn if no element exists after
    if ((goalimg.nextElementSibling == null) || (allHidden(goalimg.id, 'next'))) {
      nextbtn.style.display = 'none';
    }
  }

  //get and set img src
  let onclick = goalimg.getAttribute('onclick').toString();
  let newimgsrc = onclick.split("callImage('")[1].split("'")[0];
  let newimgalt = goalimg.getAttribute('alt');

  let extensionpos = newimgsrc.lastIndexOf('.')+1
  let newtyp = newimgsrc.substring(extensionpos);
  switchImage(newtyp, newimgsrc, newimgalt);

  createAltImgs(document.getElementById(currentimg_id), newimgsrc, newimgalt);

  //display relevant blurb
  infoblurb.innerHTML = goalimg.firstChild.innerHTML;

  //add current entry to url
  let url = new URL(window.location.href); 
  url.searchParams.set('id',currentimg_id);
  window.history.replaceState( null, '', url);

}

//trigger show prev or next img
imageview.addEventListener('click', function(el) {
  if (el.target.id == 'prev-btn') { prevnext('prev-btn');}
  if (el.target.id == 'next-btn') {prevnext('next-btn');}
})


//update gallery based off selected tags
function updateGal() {
  
  const checked = document.querySelectorAll('input[type="checkbox"]:checked');
  const selectedtags = Array.from(checked).map(x => x.id);
  const tagsInclusive = selectedtags.includes('inclusive_toggle');

  var allcontent = document.getElementById('gallery_images_container').getElementsByClassName('galimg');

  var blurbs = document.getElementsByClassName('theme_blurb');
  for (var i = 0; i < blurbs.length; i ++) {blurbs[i].style.display = 'none';}


  //all tags selected, show everything
  if (selectedtags.includes('all_toggle')) {
    for (var i = 0; i < allcontent.length; i ++) {allcontent[i].style.display = 'block';}
    document.getElementById('no_tags_txt').style.display="none";
    document.getElementById('arrayMessage').innerHTML = allcontent.length;

    window.history.replaceState(null, '', 'gallery.html');
  }


  //no tags, show nothing but prompt for tag selection
  else if ((selectedtags.length == 0) || (tagsInclusive & selectedtags.length == 1)) {
    document.getElementById('no_tags_txt').style.display="inline";
    document.getElementById('arrayMessage').innerHTML = "0";
    for (var i = 0; i < allcontent.length; i ++) {allcontent[i].style.display = 'none';}

    window.history.replaceState(null, '', 'gallery.html');
  }


  //some tags
  else {
    document.getElementById('no_tags_txt').style.display="none";
    for (var i = 0; i < allcontent.length; i ++) {
      allcontent[i].style.display = 'none';
      }
      
    var filters = {themes:[], cat:[],softlang:[],misc:[]};

    let wantedcontenttags = "";
    for (var i = 0; i < selectedtags.length; i++) {
      wantedcontenttags = wantedcontenttags.concat(`.${selectedtags[i]}`);

      //if tags are toggled to be inclusive, add comma so querySelectorAll does OR instead of AND
      if (tagsInclusive & (i < selectedtags.length-1)) {
        wantedcontenttags = wantedcontenttags.concat(', ');
      }


      //add tags to filters array for search parameter handling 
      if (selectedtags[i].startsWith("themes_")){
        filters.themes.push(selectedtags[i].substring(7));
      }
      if (selectedtags[i].startsWith("cat_")) {
        filters.cat.push(selectedtags[i].substring(4));
      }
      if (selectedtags[i].startsWith("softlang_")) {
        filters.softlang.push(selectedtags[i].substring(9));
      }
      if (selectedtags[i].startsWith("misc_")) {
        filters.misc.push(selectedtags[i].substring(5));
      }
    }


    //show all content that fulfills tag requirements
    var wantedcontent = document.querySelectorAll(wantedcontenttags);
    for (var j = 0; j < wantedcontent.length; j ++) {
      wantedcontent[j].style.display = 'block';
    }

    //show associated theme blurbs if only theme tags are selected 
    if (filters.themes.length > 0 & filters.cat.length == 0 & filters.softlang.length == 0) {
      for (var j = 0; j < filters.themes.length; j++) {
        var associatedblurb = document.getElementById("theme_blurb_".concat(filters.themes[j]));
        associatedblurb.style.display = 'block';
      }
    }

    
    //update url
    let newUrl = new URL(window.location.href); 
    for (const[taggroup, tags] of Object.entries(filters)){
      if (tags.length != 0){
        newUrl.searchParams.set(taggroup, tags.join(','));
      }
    } 

    if (tagsInclusive){
      newUrl.searchParams.delete('inclusive');
    } else {
      newUrl.searchParams.set('inclusive', 'false');
    }

    window.history.replaceState( null, '', newUrl);


    //update count
    document.getElementById('arrayMessage').innerHTML = wantedcontent.length;

  }
}

//trigger gallery update upon checkbox change
const gallery_tag_container = document.getElementById("gallery_tag_container")
gallery_tag_container.addEventListener('change', function(el) {
  if (el.target && el.target.type == 'checkbox') {updateGal();}
})


//update gallery based off urlsearchparams
function tagInput() {
  const urlParams = new URLSearchParams(window.location.search);
  var focusedimg = null;

  //exit early if no params
  if (urlParams.size == 0) {
    return;
  }

  var tagsInclusive = true;

  //process params
  const filters = [];
  for (const[taggroup, tags] of urlParams.entries()) {
   
    let ts =  tags.split(",");

    if (taggroup == 'id') {
      focusedimg = document.getElementById(`${ts[0]}`);

      if (urlParams.size == 1) {
        focusedimg.onclick();
        return
      }
    }
    else {
      for (var i = 0; i < ts.length; i++) {
        if ((taggroup == 'inclusive') & (ts[i] == 'false')) {;
          tagsInclusive = false;
        }
        else {
          filters.push(`${taggroup}_${ts[i]}`);
        }
      } 
    }

    
  }

  //all checkboxes are checked by default, so just uncheck all the ones that aren't selected
  const checkboxes = document.querySelectorAll('input[type="checkbox"]')
  for (var i = 0; i < checkboxes.length; i++) {
    if ((!filters.includes(checkboxes[i].id))) {
      document.getElementById(checkboxes[i].id).checked = false;
    }
  }

  document.getElementById('inclusive_toggle').checked = tagsInclusive;

  updateGal();
  focusedimg.onclick();
  
}
