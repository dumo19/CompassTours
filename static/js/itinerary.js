const DAY_WEIGHT = "h5";
const TITLE_WEIGHT = "h2";

function buildItinerary(data) {
  itnyContainer = document.getElementById("itinerary");

  data.forEach((item) => {
    const div = document.createElement("div");
    div.className = "day";
    div.innerHTML = `
      <div class="image-container">
        <img src=${item.img} alt=${item.alt}>
      </div>
      <div class="info-container">
        <${DAY_WEIGHT} class="day-title">${item.day}</${DAY_WEIGHT}>
        <${TITLE_WEIGHT}>${item.title}</${TITLE_WEIGHT}>
        
        
          <p>${item.description[0]}</p>
          <p>${item.description[1]}</p>
          <p>${item.description[2]}</p>
          <p>${item.description[3]}</p>
          <p>${item.description[4]}</p>
       
      </div>
    `;

    itnyContainer.appendChild(div);
  });
}

window.addEventListener("load", async () => {
  console.log("building itinerary..");
  const response = await fetch("../json/itinerary.json");
  const data = await response.json();
  // console.log(data);
  buildItinerary(data);
});
