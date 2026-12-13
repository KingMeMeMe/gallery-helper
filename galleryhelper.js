// CODED BY KINGMEMEME/MONKEYKENG, 2026

// "callImage" and "removeimage" code originally inspired by IMGENAME on neocities
// https://imgename.neocities.org/guides/misc-guides#javascript
// then i made a whoooooooooole lotta edits 

//set up filters for search params
//also load image and tags based off existing params
//and initialize matching element count to be total number of entries
const matchinggalelt_count = document.getElementById('matchinggalelt_count');

var blank_filters = {};
window.onload = function() {
  var f = document.getElementsByClassName('outergrouptag');
  for (var i = 0; i < f.length; i++){
    if (f[i].hasAttribute('id')){
      let outerid = f[i].id;
      blank_filters[outerid] = [];
    }
  }

  tagInput();

  matchinggalelt_count.innerHTML = document.getElementById('gallery_images_container').getElementsByClassName('galimg').length;  
  
}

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
    removeimage();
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

function createImgDiv(filetyp, imgsrc, imgalt, tracksrc, albumartsrc) {
    let imgdiv = null;
    if ((filetyp == 'png') || (filetyp == 'jpg') || (filetyp == 'jpeg') 
    || (filetyp == 'gif') || (filetyp == 'webp') || (filetyp == 'tiff')) {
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
    else if ((filetyp == 'mp3') || (filetyp == 'wav') || (filetyp == 'ogg')
      || (filetyp == 'opus') || (filetyp == 'mpeg')) {

      if (albumartsrc === undefined) {
        imgdiv = document.createElement("audio");
        imgdiv.setAttribute('type', `sound/${filetyp}`);
        imgdiv.controls = "controls";
        imgdiv.setAttribute('canplay', 'loaded();');
      }
      else {
        imgdiv = document.createElement("div");

        let albumart = document.createElement("img");
        albumart.src = albumartsrc;
        albumart.style.width = "50vw";

        let albumaudio = document.createElement("audio");
        albumaudio.setAttribute('type', `sound/${filetyp}`);
        albumaudio.controls = "controls";
        albumaudio.setAttribute('canplay', 'loaded();');
        albumaudio.src = imgsrc;
        albumaudio.style.position = "absolute";
        albumaudio.style.transform = "translate(-50%)";
        albumaudio.style.left = "50%";
        albumaudio.style.bottom = "0";
        albumaudio.style.width = "50vw";
        albumaudio.style.zIndex = "2";

        imgdiv.appendChild(albumart);
        imgdiv.appendChild(albumaudio);
        imgdiv.setAttribute('src', imgsrc)
      }

      
    }
    else {
      imgdiv = document.createElement("iframe");
      imgdiv.style.width = '90vw';
      imgdiv.style.height = '95vh';
      imgdiv.setAttribute('onload', 'this.contentWindow.focus(); loaded();');
    }

    //TextTrack support for video/audio
    if (tracksrc != undefined){
      let track = document.createElement("track");
      track.src = tracksrc;
      imgdiv.appendChild(track);
    }

    imgdiv.src = imgsrc;
    imgdiv.setAttribute('alt', imgalt);
    imgdiv.setAttribute('id', 'displayed-image');
    
    return imgdiv;
}

function switchImage(newtyp, imgsrc, imgalt, tracksrc, albumartsrc) {
  loader.style.display = 'flex';

  let elementRemoved = document.getElementById('displayed-image');
  let extensionpos = elementRemoved.src.lastIndexOf('.')+1
  let currenttyp = elementRemoved.src.substring(extensionpos);

  if ((currenttyp < newtyp) || (currenttyp > newtyp)) {
    elementRemoved.parentNode.removeChild(elementRemoved);

    imageview.appendChild(createImgDiv(newtyp, imgsrc, imgalt, tracksrc, albumartsrc));
  } 
  else {
    document.getElementById('displayed-image').src = imgsrc;
    document.getElementById('displayed-image').setAttribute('alt', imgalt);
  }

}

function showAlt(newbtnid, imgsrc, imgalt, tracksrc, albumartsrc) {
  let prevfocus = altimgbtncontainer.getElementsByClassName('img-selected')[0];
  prevfocus.classList.remove('img-selected');
  
  let newfocus = document.getElementById(newbtnid);
  newfocus.classList.add('img-selected');

  let extensionpos = imgsrc.lastIndexOf('.')+1
  switchImage(imgsrc.substring(extensionpos), imgsrc, imgalt, tracksrc, albumartsrc);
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

function createAltImgs(currentimg, imgsrc, imgalt, tracksrc, albumartsrc) {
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

    origimgbtn.setAttribute('onclick', `showAlt('altimgbtn_main', '${imgsrc}', '${imgalt}', '${tracksrc}', '${albumartsrc}')`);
    origimgbtn.setAttribute('aria-label', `${origimgbtn.innerHTML} (${imgsrc.substring(imgsrc.lastIndexOf('.')+1).toUpperCase()})`);
    origimgbtn.setAttribute('role','button');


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
      
      let alt_text = altimgs[i].dataset.alt;
      if (!(altimgs[i].dataset.hasOwnProperty('alt'))){
        alt_text = altimgs[i].alt;
      }
      
      let track = altimgs[i].dataset.tracksrc;
      let album = altimgs[i].dataset.albumartsrc;
      
      altimgbtn.setAttribute('onclick', `showAlt('altimgbtn_${num}', '${altimgs[i].src}', '${alt_text}', '${track}', '${album}')`);

      let extensionpos = altimgs[i].src.lastIndexOf('.')+1
      altimgbtn.setAttribute('aria-label', `${altimgbtn.innerHTML} (${altimgs[i].src.substring(extensionpos).toUpperCase()})`);
      altimgbtn.setAttribute('role','button');

      altimgbtncontainer.appendChild(altimgbtn);
    }
  }
}

function callImage(imgsrc, imgid, imgalt) {
  
  let loader = document.createElement('div');
  loader.setAttribute('id', 'loader');
  imageview.appendChild(loader);

  //update currentimg_id
  currentimg_id = imgid;
  let currentimg = document.getElementById(imgid);

  //set current image
  let extensionpos = imgsrc.lastIndexOf('.')+1
  imageview.appendChild(createImgDiv(imgsrc.substring(extensionpos), imgsrc, imgalt, currentimg.dataset.tracksrc, currentimg.dataset.albumartsrc));

  //set current blurb
  infoblurb.innerHTML = currentimg.firstChild.innerHTML;

  //set up alternate images
  createAltImgs(currentimg, imgsrc, imgalt, currentimg.dataset.tracksrc, currentimg.dataset.albumartsrc);
  
  //make overlay visible
  imageview.style.display = 'flex';

  //check if there are images before or after
  if ((currentimg.previousElementSibling.previousElementSibling == null) || !(currentimg.previousElementSibling.previousElementSibling.classList.contains('galimg')) || (allHidden(currentimg_id, 'prev'))) {
    prevbtn.style.display = 'none';
  }
  if ((currentimg.nextElementSibling == null) || !(currentimg.nextElementSibling.classList.contains('galimg')) || (allHidden(currentimg_id, 'next'))) {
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
    if ((goalimg.previousElementSibling.previousElementSibling == null) || !(goalimg.previousElementSibling.previousElementSibling.classList.contains('galimg')) || (allHidden(goalimg.id, 'prev'))) {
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
    if ((goalimg.nextElementSibling == null) || !(goalimg.nextElementSibling.classList.contains('galimg')) || (allHidden(goalimg.id, 'next'))) {
      nextbtn.style.display = 'none';
    }
  }

  //get and set img src
  let onclick = goalimg.getAttribute('onclick').toString();
  let newimgsrc = onclick.split("callImage('")[1].split("'")[0];
  let newimgalt = goalimg.dataset.alt;

  let extensionpos = newimgsrc.lastIndexOf('.')+1
  let newtyp = newimgsrc.substring(extensionpos);
  switchImage(newtyp, newimgsrc, newimgalt,  goalimg.dataset.tracksrc, goalimg.dataset.albumartsrc);

  createAltImgs(document.getElementById(currentimg_id), newimgsrc, newimgalt, goalimg.dataset.tracksrc, goalimg.dataset.albumartsrc);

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

    window.history.replaceState(null, '', window.location.origin + window.location.pathname);

    if (matchinggalelt_count.innerHTML != `${allcontent.length}`){
      matchinggalelt_count.innerHTML = allcontent.length;
    }
  }


  //no tags, show nothing but prompt for tag selection
  else if ((selectedtags.length == 0) || (tagsInclusive & selectedtags.length == 1)) {
    document.getElementById('no_tags_txt').style.display="inline";
    for (var i = 0; i < allcontent.length; i ++) {allcontent[i].style.display = 'none';}

    window.history.replaceState(null, '', window.location.origin + window.location.pathname);

    if (matchinggalelt_count.innerHTML != '0') {
      matchinggalelt_count.innerHTML = 0;
    }
  }


  //some tags
  else {
    document.getElementById('no_tags_txt').style.display="none";
    for (var i = 0; i < allcontent.length; i ++) {
      allcontent[i].style.display = 'none';
      }

    let wantedcontenttags = "";
    var filters = structuredClone(blank_filters);
    
    for (var i = 0; i < selectedtags.length; i++) {
      wantedcontenttags = wantedcontenttags.concat(`.${selectedtags[i]}`);
      
      //if tags are toggled to be inclusive, add comma so querySelectorAll does OR instead of AND
      if (tagsInclusive & (i < selectedtags.length-1)) {
        wantedcontenttags = wantedcontenttags.concat(', ');
      }


      //add tags to filters array for search parameter handling 
      var catpos = selectedtags[i].lastIndexOf('-_-');
      var curcat = selectedtags[i].substring(0,catpos);
      if (Object.keys(filters).includes(curcat)){
        filters[curcat].push(selectedtags[i].substring(catpos+3))
      }

    }


    //show all content that fulfills tag requirements
    var wantedcontent = document.querySelectorAll(wantedcontenttags);
    for (var j = 0; j < wantedcontent.length; j ++) {
      wantedcontent[j].style.display = 'block';
    }
    if (wantedcontent.length == 0) {
      document.getElementById('no_tags_txt').style.display="inline";
    }

    if (matchinggalelt_count.innerHTML != `${wantedcontent.length}`){
      matchinggalelt_count.innerHTML = wantedcontent.length;
    }
    
    
    //update url
    let newUrl = new URL(window.location.origin + window.location.pathname); 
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
  // alert(window.location.search);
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
          filters.push(`${taggroup}-_-${ts[i]}`);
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
