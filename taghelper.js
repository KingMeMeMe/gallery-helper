// CODED BY KINGMEMEME/MONKEYKENG, 2026
// to be used in conjunction with jquery


$(function () {
    $(".maincheck").click(function(){
        var is_checked=$(this).is(":checked");
        $(this).next().next().find('input').prop("checked",is_checked);

    });
    $(".innergrouptag > li > input[type='checkbox']").change(function() {
        is_checked=$(this).is(":checked");

        $(this).closest(".innergrouptag").find('input').each(function(){is_checked = $(this).is(":checked") && is_checked});
        
        $(this).closest(".groupcheck").find('.maincheck').prop("checked",(!is_checked)?is_checked:true);
    });
});


$(function () {
    $("#all_toggle").click(function(){
        var is_checked=$(this).is(":checked");
        $("#gallery_tag_container").find('input').slice(1).prop("checked",is_checked);
    });

    $("input[type='checkbox']").change(function() {
        is_checked=$(this).is(":checked");

        $("#gallery_tag_container").find('input').slice(1).each(function(){is_checked = $(this).is(":checked") && is_checked});
        
        $("#all_toggle").prop("checked",is_checked);
    });

});
