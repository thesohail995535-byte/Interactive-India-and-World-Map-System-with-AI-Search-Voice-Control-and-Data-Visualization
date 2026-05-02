const map = document.getElementById("map");
const info = document.getElementById("info-box");
const search = document.getElementById("search");

const suggestionsBox = document.getElementById("suggestions");
const historyBox = document.getElementById("history");

let svgDoc = null;
let chart = null;

let historyList = JSON.parse(localStorage.getItem("history")) || [];
let topSearch = {};

// AI alias
const aliasMap = {
  "new delhi": "delhi",
  "bombay": "mumbai",
  "calcutta": "kolkata",
  "up": "uttar pradesh"
};

// LOAD
function loadIndia(){
  map.data = "india.svg";
}

function loadWorld(){
  map.data = "world.svg";
}

// AFTER LOAD
map.addEventListener("load", () => {
  svgDoc = map.contentDocument;
  const paths = svgDoc.querySelectorAll("path");

  paths.forEach(p => {
    let id = p.id.toLowerCase();
    p.onclick = () => selectRegion(p, id, paths);
  });
});

// SELECT REGION
async function selectRegion(p, id, paths){

  paths.forEach(x => {
    x.classList.remove("active");
    x.style.fill = "";
  });

  p.classList.add("active");

  // ⭐ TRACKING
  updateTop(id);
  addToHistory(id);

  let cleanId = id.replace(/[-_]/g, " ");
  let d = data[cleanId];

  if(d){
    updateInfo(`📍 ${id}`, d.capital, d.population, d.area);
    updateChart(d.population);
    return;
  }

  try{
    let res = await fetch(`https://restcountries.com/v3.1/name/${id}`);
    let json = await res.json();
    let c = json[0];

    updateInfo(
      `🌎 ${c.name.common}`,
      c.capital?.[0],
      c.population,
      c.area + " km²"
    );

    updateChart(c.population);

  }catch(e){
    info.innerText = "❌ Data not found";
  }
}

// INFO
function updateInfo(title, capital, population, area){
  info.innerText = `${title}

Capital: ${capital}
Population: ${population}
Area: ${area}`;
}

// CHART
function updateChart(pop){
  const ctx = document.getElementById("chart");

  if(chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Population"],
      datasets: [{
        label: "Population",
        data: [pop]
      }]
    }
  });
}

// SEARCH
search.addEventListener("input", () => {

  let value = search.value.toLowerCase().trim();
  if(!svgDoc) return;

  const paths = svgDoc.querySelectorAll("path");
  suggestionsBox.innerHTML = "";

  value = aliasMap[value] || value;

  paths.forEach(p => {
    let id = p.id.toLowerCase();

    if(id.includes(value) && value){

      p.style.fill = "yellow";

      let div = document.createElement("div");
      div.innerText = id;

      div.onclick = () => {
        selectRegion(p, id, paths);
      };

      suggestionsBox.appendChild(div);

    } else {
      p.style.fill = "";
    }

  });

});

// VOICE
function startVoice(){
  let recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.lang = "en-IN";

  recognition.onresult = function(e){
    let text = e.results[0][0].transcript.toLowerCase();
    search.value = text;
    search.dispatchEvent(new Event("input"));
  };

  recognition.start();
}

// HISTORY
function addToHistory(id){
  historyList.unshift(id);
  historyList = [...new Set(historyList)].slice(0,5);
  localStorage.setItem("history", JSON.stringify(historyList));
  renderHistory();
}

function renderHistory(){
  historyBox.innerHTML = "<b>Recent:</b>";
  historyList.forEach(item => {
    let div = document.createElement("div");
    div.innerText = item;

    div.onclick = () => {
      search.value = item;
      search.dispatchEvent(new Event("input"));
    };

    historyBox.appendChild(div);
  });
}

renderHistory();

// TOP SEARCH
function updateTop(id){
  topSearch[id] = (topSearch[id] || 0) + 1;
}

// DEFAULT
loadIndia();