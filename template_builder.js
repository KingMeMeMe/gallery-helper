let supportedFileExtensions = ['.png', '.jpeg', '.jpg', '.gif', '.pdf', '.mp4', '.mov'];

function galleryGen() {
    let output = document.getElementById("gallery_highlight-content");

    let prefix = document.getElementById("dir_prefix").value;

    let suffix = document.getElementById("thumb_suffix").value;
    let thumb_altdir = document.getElementById("thumb_prefix").value;
    let thumb_extension = document.getElementById("thumb_extension").value;

    let no_match_txt = document.getElementById("matches_flavortext").value;
    let add_classes = document.getElementById("additional_classes").value;

    let galimgHTML = `<div id="image-view"  style="border:none;"> 
    <div id="gal-btn-container">
        <div id="prev-nxt-container">
            <div id="prev-btn" role="button" aria-label="Previous">Prev</div>
            <div id="next-btn" role="button" aria-label="Next">Next</div> 
        </div>
        <div id="x-btn" onclick="removeimage()" role="button" aria-label="Exit Entry"> X </div>
    </div>
    <div id="alt-image-btn-container"></div>
    <div id="image-view-info-container" style="bottom: -43vh;">
        <div id="image-view-info-btn" onclick="toggleInfo(), playSound('paper_rustle_sound')"
        role="button" aria-label="Details">Details</div>
        <div id="image-view-info"></div>
    </div>
</div>   
    
<div id="gallery_container">

    <div id="gallery_images_container">
        <p id="no_tags_txt" style="display:none;">${no_match_txt}</p>`;

    for (const file of dir_picker.files) {

        var url = file.webkitRelativePath;
        if ((prefix != null) && (prefix.trim().length != 0)){
            url = prefix+url;
        } 

        let name = file.name;
        var extensionPos = name.lastIndexOf('.');
        let id = name.substring(0,extensionPos)

        var extension = name.substring(extensionPos)

        if (!supportedFileExtensions.includes(extension)){
            continue;
        }

        if ((thumb_extension != null) && (thumb_extension.trim().length != 0)) {
            extension = thumb_extension;
        }

        var thumbName = id;
        if ((suffix != null) && (suffix.trim().length != 0)){
            thumbName += suffix;
        }
        thumbName += extension;

        var thumburl = '';

        if ((thumb_altdir == null) || (thumb_altdir.trim().length == 0)){
            extensionPos = url.lastIndexOf('/');
            thumburl = url.substring(0,extensionPos+1)+thumbName;
        } else {
            thumburl = thumb_altdir+thumbName;
        }

        // imgdiv = `
        // name: ${name}
        // extensionPos:   ${extensionPos}
        // extension:      ${extension}
        // id:             ${id}
        // thumbName:      ${thumbName}
        
        // thumb_altdir:   ${thumb_altdir}, ${url.substring(0,extensionPos)}
        // thumbUrl:       ${thumburl}
        
        // `

        imgdiv = `

        <div loading="lazy" tabindex="0"
            class="galimg ${add_classes}" id="${id.replace(/\s+/g,'_')}"
            style="background-image: url('${thumburl}');"
            alt=" "
            data-alt=" "
            onclick="callImage('${url}', this.id, this.getAttribute('data-alt'))"><div class="galdesc">
                                <h2> ${id} </h2>
                                <h5>  </h5>
                                <p>   </p>
            </div>
        </div>`

        galimgHTML += imgdiv;
    }

    let externalSites = document.getElementById('external_links').value.split(/(\s+)/);
    for (var i = 0; i < externalSites.length; i++){
        if (externalSites[i].trim().length > 0) {
           imgdiv = `

            <div loading="lazy" tabindex="0"
            class="galimg ${add_classes}" id="[LINK PLACEHOLDER ID]"
            style="background-image: url('[LINK PLACEHOLDER BG URL]');"
            alt=" "
            onclick="callImage('${externalSites[i]}', this.id)"><div class="galdesc">
                                <h2> [LINK PLACEHOLDER TITLE] </h2>
                                <h5>  </h5>
                                <p>   </p>
                            </div>
            </div>`

            galimgHTML += imgdiv; 
        }
    }


    output.textContent = galimgHTML+`

    </div>
</div>`;

    Prism.highlightElement(output);
}

var uniqID = 3;

function generateTagItem(type) {
    let tag_list = document.getElementById('tag_list');

    let item_inner = document.createElement('input');
    item_inner.setAttribute('type', 'text');

    let handle = document.createElement('span');
    handle.innerHTML = '&#8597;&#10240;';
    handle.classList.add('handle');

    let x = document.createElement('span');
    x.innerHTML = '&#10006;';
    x.classList.add('delete');

    let tag_item = document.createElement('div');
    if (type=='cat') {
        item_inner.classList.add('catt');
        tag_item.classList.add('tagcategory');
    } else if (type=='tag') {
        item_inner.classList.add('tagt');
        tag_item.classList.add('tagtag');
    }
    tag_item.classList.add('list-group-item');
    tag_item.appendChild(handle);
    tag_item.appendChild(item_inner);
    tag_item.appendChild(x);
    tag_item.setAttribute('id', uniqID);
    uniqID += 1;

    if (type=='tag'){
        let inner_inner = document.createElement('div');
        inner_inner.classList.add('list-group');
        inner_inner.classList.add('nested-sortable');

        new Sortable(inner_inner, {
            group: 'nested',
            animation: 130,
            fallbackOnBody: true,
            swapThreshold: 0.85,
            ghostClass: '.ghost-item',
            handle: '.handle',
            onMove: function(evt){
                if (evt.to.classList.contains('list-group') 
                && ((evt.dragged.classList.contains('tagcategory')) ||(evt.dragged.parentNode.classList.contains('list-group')) ||(evt.dragged.lastElementChild.childElementCount > 0))){
                    return false;
                }
                return true;
            }
        })

        tag_item.appendChild(inner_inner);
    }

    tag_list.appendChild(tag_item);
}
document.getElementById('tag_list').addEventListener("click", function(e){
    var t = e.target;

    if (t.classList.contains('delete')){
        t.parentNode.parentNode.removeChild(t.parentNode);
    }
})

var sortable = new Sortable(document.getElementById('tag_list'), {
    group: 'nested',
    animation: 130,
    fallbackOnBody: true,
    swapThreshold: 0.85,
    ghostClass: '.ghost-item',
    handle: '.handle',
    dataIdAttr: 'id',
    onMove: function(evt){
        if (evt.to.classList.contains('list-group') 
        && ((evt.dragged.classList.contains('tagcategory')) ||(evt.dragged.parentNode.classList.contains('list-group')) ||(evt.dragged.lastElementChild.childElementCount > 0))){
            return false;
        }
        return true;
    }
});

var subSortable = new Sortable(document.getElementById('example_subtag'), {
        group: 'nested',
        animation: 130,
        fallbackOnBody: true,
        swapThreshold: 0.85,
        ghostClass: '.ghost-item',
        handle: '.handle',
        onMove: function(evt){
            if (evt.to.classList.contains('list-group') 
            && ((evt.dragged.classList.contains('tagcategory')) ||(evt.dragged.parentNode.classList.contains('list-group')) ||(evt.dragged.lastElementChild.childElementCount > 0))){
                return false;
            }
            return true;
        }
});

var subsubSortable = new Sortable(document.getElementById('example_subsubtag'), {
    group: 'nested',
    animation: 130,
    fallbackOnBody: true,
    swapThreshold: 0.85,
    ghostClass: '.ghost-item',
    handle: '.handle',
    onMove: function(evt){
        if (evt.to.classList.contains('list-group') 
        && ((evt.dragged.classList.contains('tagcategory')) ||(evt.dragged.parentNode.classList.contains('list-group')) ||(evt.dragged.lastElementChild.childElementCount > 0))){
            return false;
        }
        return true;
    }
});

function generateArray(){
    var firstCat = true;
    var noCat = true;
    var tagBeforeCat = false;
    var unclosedCat = false;
    var currentCat = 'uncat-_-';

    let output = document.getElementById("tag_highlight-content");

    var order = sortable.toArray();
    var plaintextOrder = `<div id="gallery_tag_container">

    <p aria-live="polite"><b>Matches: </b><span id="matchinggalelt_count"></span></p>

    <hr>

    <div class="tag_group" style="margin-top:1em">
        <ul class="outergrouptag" id="utility_tags">
            <li>
                <input type="checkbox" tabindex="3" 
                checked id="all_toggle" name="All works" class="maincheck" />
                <label for="all_toggle" >SHOW ALL</label>
            </li>
            <li>
                <input type="checkbox" tabindex="3" 
                checked id="inclusive_toggle" name="Inclusive tags" class="maincheck"  />
                <label for="inclusive_toggle" > Inclusive tags</label>
            </li>
        </ul>
    </div>
    
    <hr>
    `;

    for (var i = 0; i < order.length; i++){
        let currElement = document.getElementById(order[i]).children[1];


        if (document.getElementById(order[i]).classList.contains('tagcategory')){
            if (!firstCat){
                plaintextOrder += `
    </div>`;
                unclosedCat = false;
            }

            if (tagBeforeCat){
                plaintextOrder += `

            </ul>

        </div>
                    `;

                tagBeforeCat = false;
            }

            plaintextOrder += `
            
    <div class="tag_group">

        <h3>${currElement.value}</h3>
        <ul class="outergrouptag" id="${currElement.value.replace(/\s+/g,'_')}">
        `;

            currentCat = currElement.value.replace(/\s+/g,'_')+'-_-';
            unclosedCat = true;
            if (firstCat) {
                firstCat = false;
                noCat = false;
            }
        }

        if (document.getElementById(order[i]).classList.contains('tagtag')) {
            if (firstCat && !tagBeforeCat){
                tagBeforeCat = true;

                plaintextOrder += `
            
        <div class="tag_group">

            <ul class="outergrouptag">
                    `;

            }
            

            if (document.getElementById(order[i]).children[3].childElementCount > 0){
                var outerid = currElement.value.replace(/\s+/g,'_')

                plaintextOrder += `
            <li class="groupcheck">
                <input type="checkbox" tabindex="3" 
                checked id="${currentCat}${outerid}" name="${currElement.value}" class="maincheck" />
                <label for="${currentCat}${outerid}">${currElement.value}</label>`;


                let currNest = document.getElementById(order[i]).children[3];
                let subOrder = `
                <ul class="innergrouptag">`
    
                for (var j = 0; j < currNest.childElementCount; j++){
                    let currNestedChild = currNest.children[j].children[1].value;
                    subOrder += `
                    <li>
                        <input type="checkbox" tabindex="3" 
                        checked id="${currentCat}${outerid}_${currNestedChild.replace(/\s+/g,'_')}" name="${currNestedChild}">
                        <label for="${currentCat}${outerid}_${currNestedChild.replace(/\s+/g,'_')}">${currNestedChild}</label>
                    </li>`;
                }
                subOrder += `
                </ul>
            </li>
            `
    
                plaintextOrder+= subOrder;
            } 
            else {
                plaintextOrder += `
            <li>       
                <input type="checkbox" tabindex="3" 
                checked id="${currentCat}${currElement.value.replace(/\s+/g,'_')}" name="${currElement.value}" class="maincheck" />
                <label for="${currentCat}${currElement.value.replace(/\s+/g,'_')}">${currElement.value}</label>
            </li>
            `;
            }
        }

        
    }

    if (unclosedCat || tagBeforeCat){
        plaintextOrder += `
        </ul>

    </div>`;
    }
    
    plaintextOrder += `

</div>`

    output.textContent = plaintextOrder;
    Prism.highlightElement(output);
}

function copyHTML(textarea) {
    navigator.clipboard.writeText(document.getElementById(textarea).textContent);
}

function downloadHTML(textarea, btn) {
    var text = document.getElementById(textarea).textContent;
    var HTMLfile = new Blob([text], {type: 'text/html'});

    window.URL = window.URL || window.webkitURL;
    
    var downloader = document.getElementById(btn);

    downloader.setAttribute("href", window.URL.createObjectURL(HTMLfile));
    downloader.setAttribute("download", `${textarea}.html`)

}

function toggleHidden(block, closedIcon, openedIcon){
    if (document.getElementById(closedIcon).style.display === 'inline'){
        document.getElementById(closedIcon).style.display='none';
        document.getElementById(block).style.display='block'; 
        document.getElementById(openedIcon).style.display='inline';}
    else {
        document.getElementById(closedIcon).style.display='inline';
        document.getElementById(block).style.display='none'; 
        document.getElementById(openedIcon).style.display='none';
        }
}