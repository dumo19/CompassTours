const images = [
  "../img/forum.jpg",
  "../img/vatican.jpg",
  "../img/amalfi.jpg",
  "../img/florence.jpg",
  "../img/tuscany.jpg",
  "../img/lucca.jpg",
  "../img/rialto.jpg",
  "../img/murano.jpg",
  "../img/st-marks.jpg",
];

let intId = null;
let idx = 0;

function startSlideshow() {
  console.log("in slide");
  if (intId !== null) return;
  console.log("Starting slideshow...");

  intId = setInterval(() => {
    currentImg = document.getElementById("slideshow-image");

    idx = (idx + 1) % images.length;
    currentImg.src = images[idx];
    // currentImg.style.opacity = 0;

    // setTimeout(() => {
    //   idx = (idx + 1) % images.length;
    //   currentImg.src = images[idx];
    //   currentImg.style.opacity = 1;
    // }, 500);
  }, 5000);
}

window.onload = startSlideshow();

// function stopSlideshow() {
//   console.log("Stopping slideshow...");
//   clearInterval(intId);
//   intId = null;
// }
