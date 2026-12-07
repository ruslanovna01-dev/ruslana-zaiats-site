(function(){
  function getId(href){
    var m=href.match(/\/presentation\/d\/([^/?#]+)/)||href.match(/\/file\/d\/([^/?#]+)/);
    return m?m[1]:null;
  }
  function isPresentationLink(a){
    var href=a.href||"";
    if(/docs\.google\.com\/presentation\/d\//.test(href)) return true;
    if(/drive\.google\.com\/file\/d\//.test(href)){
      var t=(a.textContent||"").toLowerCase();
      var card=a.closest(".product-card,.activity-card,.portfolio-card,.card");
      var ct=card?(card.textContent||"").toLowerCase():"";
      return t.includes("презентац") || (a.matches(".portfolio-card,.card") && ct.includes("презентац"));
    }
    return false;
  }
  function makeFrame(id,title){
    var box=document.createElement("div");
    box.className="site-presentation-embed";
    var iframe=document.createElement("iframe");
    iframe.src="https://drive.google.com/file/d/"+id+"/preview";
    iframe.title=title||"Презентація";
    iframe.loading="lazy";
    iframe.allow="autoplay; fullscreen";
    iframe.setAttribute("allowfullscreen","");
    box.appendChild(iframe);
    return box;
  }
  document.querySelectorAll("a[href]").forEach(function(a){
    if(!isPresentationLink(a)||a.dataset.embedHandled==="1") return;
    var id=getId(a.href); if(!id) return;
    var title=(a.textContent||"Презентація").trim().replace(/\s+/g," ");
    var frame=makeFrame(id,title);
    if(a.matches(".portfolio-card,.card")){
      if(!(a.nextElementSibling && a.nextElementSibling.classList && a.nextElementSibling.classList.contains("site-presentation-embed"))){
        a.parentNode.insertBefore(frame,a.nextSibling);
      }
      a.dataset.embedHandled="1";
      return;
    }
    var actions=a.closest(".presentation-actions,.product-actions,.event-links");
    if(actions){
      var host=actions.parentElement;
      if(host && host.querySelector(".presentation-view iframe,.presentation-frame iframe,.site-presentation-embed iframe")){a.dataset.embedHandled="1";return}
      if(actions.previousElementSibling && actions.previousElementSibling.classList && actions.previousElementSibling.classList.contains("site-presentation-embed")) return;
      actions.parentNode.insertBefore(frame,actions);
      a.dataset.embedHandled="1";
      return;
    }
    var card=a.closest(".product-card,.activity-card");
    if(card && a!==card){
      if(!card.querySelector(".site-presentation-embed")) card.insertBefore(frame,a.parentElement||a);
      a.dataset.embedHandled="1";
      return;
    }
  });
})();