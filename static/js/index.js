import * as ext from "./lib.js";


let maxPresses = 0;
const dati = document.querySelectorAll(".keyboard-key p");
/* Listeners */
document.addEventListener("keydown",HandleKey);
document.addEventListener("keyup",HandleKey);
document.getElementById("Keyboard-Layout").addEventListener("change", e => UpdateViewKeys({ type: "layoutChange", value: e.target.value }));
document.getElementById("Theme").addEventListener("change", e => UpdateViewKeys({type:"themeselection",value: e.target.value}));
document.getElementById("benchmark").addEventListener("click",RunPress);
document.getElementById("btn-next")
    .addEventListener("click", () => Rotate(1));

document.getElementById("btn-previous")
    .addEventListener("click", () => Rotate(-1));

document.getElementById("btn-mode")
    .addEventListener("click", () => SwitchMode());
let shiftPressed = false, capsLockActive = false;
/**/
/* Handles what elements to show */
function SwitchMode()
{
	console.log("it works");
    const mode = document.getElementById('btn-mode');
    const textBox = document.getElementById('battlefield');
    textBox.value = '';
    HeatMapReset();
    StatsReset();
	if (mode.textContent == "Live") 
	{
		mode.textContent = "File";
		document.getElementById("inputfile").style.display = "block"
		document.getElementById("benchmark").style.display = "block"
		document.getElementById("btn-clear").style.display = "none"
		document.getElementById("btn-previous").style.display ="block"
		document.getElementById("btn-next").style.display ="block"
		document.getElementById("btn-export").style.display = "block"
		document.getElementById("battlefield").style.display = "none"
		
	}	
	else
	{
		mode.textContent = "Live";
		document.getElementById("inputfile").style.display = "none"
		document.getElementById("benchmark").style.display = "none"
		document.getElementById("btn-clear").style.display = "block"
		document.getElementById("btn-previous").style.display ="none"
		document.getElementById("btn-next").style.display ="none"
		document.getElementById("btn-export").style.display = "none"
		document.getElementById("battlefield").style.display = "block"

	}
		
}


/* After file analysis, It is where you change keyboard layout and how the heatmap changes */
function Rotate(num)
{
    ext.RotateKeyboardLayout(num);
	const layout =
        document.querySelector("#Keyboard-Layout").value;

    ext.LoadLayoutHeatmap(layout);
	Statistics();

}
/* Handles UI and logic during typing in Live Mode */
function HandleKey(e)
{
	UpdateViewKeys(e);
	HandleCapModifiers(e);
	if(e.type === "keydown")
	{
		KeyOverride(e);
		Statistics();
	}
}

/* Changes the state variable for shift and caps lock */
function HandleCapModifiers(e)
{
	if(e.type === "keydown")
	{
		if(e.code === "ShiftLeft" || e.code === "ShiftRight")
		{	shiftPressed = true;}
	
		if(e.code === "CapsLock")
		{
			capsLockActive = !capsLockActive;
		}
	}
	else if(e.type === "keyup")
	{
		if(e.code === "ShiftLeft" || e.code === "ShiftRight")
			{shiftPressed = false;}
	}
}

/* UI Event Dispatcher */
function UpdateViewKeys(e) {
    if(e.type === "keydown")
	{
	if(!e.repeat)
		{
		if (    e.code === "ShiftLeft" ||
        		e.code === "ShiftRight" ||
        		e.code === "CapsLock")
			{
   	        	ext.casepress(dati);
			}
	
    		ext.changekeycolor(e.code);
		}
	}

    else if (e.type === "keyup")
	{
	if(!e.repeat && (e.code === "ShiftLeft" || e.code === "ShiftRight")) 
		{
			ext.casepress(dati);
		}

	}

   if(e.type === "layoutChange"){
		ext.setlayout(e.value);
    	const mode = document.getElementById('btn-mode');
		if (mode.textContent == "Live"){
				const textBox = document.getElementById('battlefield');
    			const clearbutton = document.getElementById('btn-clear');		
			    	textBox.value = '';
					textBox.focus();
					HeatMapReset();
					StatsReset();

			}
   }
   
}

/* Vital Function that handle how non-character keys are implemented in the text area*/
function KeyOverride(e) {
    const battlefield = document.querySelector("#battlefield");
    if (document.activeElement !== battlefield) return;

    e.preventDefault(); 

    console.log("You're writing in the text area.");
    console.log(e.code);
    
    if (e.code === "Backspace") {
        battlefield.value = battlefield.value.slice(0, -1);
    } else if(e.code === "Space"){
	battlefield.value += " ";	
    } else if (e.code === "Enter") {
        battlefield.value += "\n";
    } else if (e.code === "Tab") {
        battlefield.value += "\t";
    } else if (!ext.ignoredCodes.includes(e.code) && ext.getKey(e.code) !== undefined) {
	let res = ext.getKey(e.code);	
	    if(res.length === 1 && res.match(/[a-z]/i)){
			const upper = shiftPressed !== capsLockActive; 
			res = upper ? res.toUpperCase() : res.toLowerCase();
        		battlefield.value += res; 
	    }
	    else
	    {
		    battlefield.value += res;
	    }
    }
    battlefield.scrollTop = battlefield.scrollHeight;
		HeatMap(e);
}
/* Logic Function that updates the maxPresses Variable, updates the count of each key and calls "UpdateKeyColors" function */
function HeatMap(e) {
    const key = document.querySelector(
        `.keyboard-key p[data-code="${e.code}"]`
    );
    if (!key) return;

    const parent = key.parentElement;

    let count = parseInt(parent.dataset.pressCount) || 0;
    count++;
    // DOM dataset is used as runtime state store for key press counters (no separate model layer)
    parent.dataset.pressCount = count;

    // Update Max variable 
    if (count > maxPresses) {
        maxPresses = count;
    }  
    
    ext.UpdateKeyColors(maxPresses);
   ext.LayoutCountings[document.querySelector("#Keyboard-Layout").value][e.code] = count;
}

/* Clear button pressed , live only, resets heatmap, stats and the countings of keys */
function clearButton(){
    const textBox = document.getElementById('battlefield');
    const clearbutton = document.getElementById('btn-clear');
    
    clearbutton.addEventListener('click', () => {
    	textBox.value = '';
	textBox.focus();
	HeatMapReset();
	StatsReset();
    })
}


document.querySelector("#btn-export").addEventListener("click",()=>{ext.exportLayoutAnalysis();});

/* Function called once you refresh the page or you enter in the website */
document.addEventListener('DOMContentLoaded', clearButton);
document.addEventListener('DOMContentLoaded', SwitchMode);

/* file mode only, opens the file and starts with analysing */
function RunPress()
{
		const filedom = document.getElementById("inputfile");
		const file = filedom.files[0];

		if(!file)
			{
				alert("");
				return;
			}

		const reader = new FileReader();

		reader.onload = function(e)
		{
					const text = e.target.result;
					console.log("File content: ");
				        //HeatMapFromFile(text);	
					HeatMapFromFileall(text);
		}
		

		reader.readAsText(file);
}

/* Resets heatmap and Stats and reads letter by letter and updates heatmap and statistics once the file ends*/
function HeatMapFromFile(text)
{
	HeatMapReset();
	StatsReset();
	for (const letter of text)
		{
			let code = ext.getKeyCode(letter.toLowerCase());
			const key = document.querySelector(
       			 `.keyboard-key p[data-code="${code}"]`
    				);
	    		if (!key) continue;

  		 	 const parent = key.parentElement;

	    		// contatore
			    let count = parseInt(parent.dataset.pressCount) || 0;
			    count++;
			    parent.dataset.pressCount = count;
			     
			    ext.LayoutCountings[document.querySelector("#Keyboard-Layout").value][code] = count;
			    
			    // aggiorna massimo globale
			    if (count > maxPresses) {
				maxPresses = count;
			    }  
			

		}
	ext.UpdateKeyColors(maxPresses);
	Statistics();
}
/* HeatMap color reset and counting variables */
function HeatMapReset()
{
	maxPresses = 0;
	ext.ResetKeyColors();
	ext.resetCountKeysVariables();
}

/* Resets values */
function StatsReset()
{
	document.getElementById("countTotalChars").textContent = 0;
	document.getElementById("HomeRowUsage").textContent = "Unknown"; 
	document.getElementById("HandBalanceRight").textContent = "Unknown";
	document.getElementById("HandBalanceLeft").textContent = "Unknown"; 
	document.getElementById("travelDistance").textContent = "Unknown"; 

}

/* Handles UI */
function Statistics()
{
	
	let totalkeypress = ext.RetrieveTotalKeyPresses();
	if(totalkeypress === 0)
		return;
	let homerowusage = (ext.RetrieveHomeRowPresses() / totalkeypress * 100).toFixed(2) ;
	const handusage = ext.RetrieveHandUsage();
	let righthandusage = ((handusage.right / totalkeypress) * 100).toFixed(2);
	let lefthandusage = ((handusage.left / totalkeypress) * 100).toFixed(2);
	let travelDistance = ext.RetrieveTravelDistance();
 	let travelDistancemean = (travelDistance/totalkeypress).toFixed(2);	



	const layout = document.querySelector("#Keyboard-Layout").value;	
	ext.LayoutResults[layout].totalKeyPress = totalkeypress; 
	ext.LayoutResults[layout].homeRowUsage = homerowusage; 
	ext.LayoutResults[layout].rightHandUsage = righthandusage; 
	ext.LayoutResults[layout].leftHandUsage = lefthandusage; 
	ext.LayoutResults[layout].travelDistance = travelDistancemean; 
	


	document.getElementById("countTotalChars").textContent = totalkeypress ;
	document.getElementById("HomeRowUsage").textContent = homerowusage +" %";
	document.getElementById("HandBalanceRight").textContent = righthandusage +" %";
	document.getElementById("HandBalanceLeft").textContent = lefthandusage + " %"; 
	document.getElementById("travelDistance").textContent = travelDistancemean;




	console.log(ext.LayoutResults[layout].totalKeyPress); 
	console.log(ext.LayoutResults[layout].homeRowUsage); 
	console.log(ext.LayoutResults[layout].rightHandUsage);
	console.log(ext.LayoutResults[layout].leftHandUsage); 
	console.log(ext.LayoutResults[layout].travelDistance);	

}

/* Like HeatMapFromFile, It give results for all layouts */
async function HeatMapFromFileall(text)
{	
	for(let i = 0; i<ext.layoutNames.length; i++)
	{
		await ext.sleep(2000);
		ext.RotateKeyboardLayout();
		HeatMapReset();
		StatsReset();	
		ext.resetCountKeysVariables(maxPresses);
		HeatMapFromFile(text);
	}

}

