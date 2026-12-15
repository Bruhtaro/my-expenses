(function(){
"use strict";
document.addEventListener("DOMContentLoaded",function(){
 var root=document.getElementById("quickGuide"); if(!root)return;
 var items=root.querySelectorAll("details");
 items.forEach(function(item){item.addEventListener("toggle",function(){
  if(item.open)items.forEach(function(other){if(other!==item)other.open=false});
 })});
});
})();