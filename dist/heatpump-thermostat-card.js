/* heatpump-thermostat-card v0.1.0 | MIT License */
var lt=[{name:"entity",required:!0,selector:{entity:{domain:"climate"}}},{name:"name",selector:{text:{}}},{name:"profile",selector:{select:{mode:"dropdown",options:[{value:"generic",label:"Generic Heat Pump"},{value:"daikin_p1p2",label:"Daikin Altherma (P1P2MQTT)"}]}}},{name:"background_style",selector:{select:{mode:"dropdown",options:[{value:"soft_fade",label:"Soft Fade (Default)"},{value:"neutral",label:"Neutral Flat"}]}}},{name:"language",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Auto (Home Assistant)"},{value:"nl",label:"Nederlands"},{value:"en",label:"English"},{value:"de",label:"Deutsch"},{value:"fr",label:"Fran\xE7ais"}]}}},{name:"dhw_control",selector:{select:{mode:"dropdown",options:[{value:"toggle",label:"Boiler + Footer Room Toggle (Default)"},{value:"boiler",label:"Boiler Only"},{value:"room",label:"Room Only"}]}}},{name:"action_entity",selector:{entity:{domain:["select","sensor"]}}},{name:"defrost_entity",selector:{entity:{domain:["binary_sensor","sensor"]}}},{name:"buh_entity",selector:{entity:{domain:["binary_sensor","sensor"]}}},{name:"dhw_climate",selector:{entity:{domain:"climate"}}},{name:"dhw_temp_entity",selector:{entity:{domain:"sensor"}}},{name:"dhw_enabled_entity",selector:{entity:{domain:["binary_sensor","switch"]}}},{name:"outside_temp_entity",selector:{entity:{domain:"sensor"}}},{name:"power_entity",selector:{entity:{domain:"sensor"}}},{name:"flow_entity",selector:{entity:{domain:"sensor"}}},{name:"water_pressure_entity",selector:{entity:{domain:"sensor"}}},{name:"error_code1_entity",selector:{entity:{domain:"sensor"}}},{name:"error_code2_entity",selector:{entity:{domain:"sensor"}}},{name:"error_subcode_entity",selector:{entity:{domain:"sensor"}}},{name:"error_entity",selector:{entity:{domain:"sensor"}}},{name:"leaving_water_entity",selector:{entity:{domain:"sensor"}}},{name:"return_water_entity",selector:{entity:{domain:"sensor"}}},{name:"compressor_entity",selector:{entity:{domain:"sensor"}}}],He=new Map([["entity","Climate Entity"],["name","Card Name"],["profile","Profile"],["background_style","Background Style"],["language","Language"],["dhw_control","DHW Control Mode"],["action_entity","Operating Action Entity (Optional)"],["defrost_entity","Defrost Entity (Optional)"],["buh_entity","Backup Heater (BUH) Entity (Optional)"],["dhw_climate","DHW Boiler Climate Entity (Optional)"],["dhw_temp_entity","DHW Boiler Temperature Sensor (Optional)"],["dhw_enabled_entity","DHW Enabled Sensor (Optional)"],["outside_temp_entity","Outside Temperature Sensor (Optional)"],["power_entity","Power Consumption Sensor (Optional)"],["flow_entity","Water Flow Sensor (Optional)"],["water_pressure_entity","Water Pressure Sensor (Optional)"],["error_code1_entity","Daikin ErrorCode1 Entity (Optional)"],["error_code2_entity","Daikin ErrorCode2 Entity (Optional)"],["error_subcode_entity","Daikin ErrorSubCode Entity (Optional)"],["error_entity","Pre-decoded Error Code Entity (Optional)"],["leaving_water_entity","Leaving Water Temp (R2T) (Optional)"],["return_water_entity","Return Water Temp (R4T) (Optional)"],["compressor_entity","Compressor Sensor (Optional)"]]),dt=`
:host {
  display: block;
  padding: 4px 0;
  font-family: var(--paper-font-body1_-_font-family, sans-serif);
}
.fallback-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
label {
  font-size: 12px;
  font-weight: 600;
  color: var(--secondary-text-color, #64748B);
}
input, select {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--divider-color, rgba(128,128,128,0.35));
  background: var(--card-background-color, transparent);
  color: var(--primary-text-color, inherit);
  font-size: 14px;
}
`,xe=class extends HTMLElement{root;hostDiv;_config={entity:""};_hass;_haForm;constructor(){super(),this.root=this.attachShadow({mode:"open"});let e=document.createElement("style");e.textContent=dt,this.root.appendChild(e),this.hostDiv=document.createElement("div"),this.root.appendChild(this.hostDiv)}setConfig(e){this._config=structuredClone(e),this.render()}set hass(e){this._hass=e,this._haForm&&(this._haForm.hass=e)}connectedCallback(){this.render(),customElements.get("ha-form")||customElements.whenDefined("ha-form").then(()=>{this.isConnected&&this.render()})}emitChange(e){let t={...structuredClone(this._config),...e};for(let[r,n]of Object.entries(e))(n===""||n===void 0)&&delete t[r];this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}render(){if(customElements.get("ha-form")){if(!this._haForm){let n=document.createElement("ha-form");n.schema=lt,n.computeLabel=i=>He.get(i.name)??i.name,n.addEventListener("value-changed",i=>{let o=i.detail;o?.value&&this.emitChange(o.value)}),this._haForm=n,this.hostDiv.replaceChildren(n)}this._haForm.hass=this._hass,this._haForm.data={profile:"generic",background_style:"soft_fade",language:"auto",dhw_control:"toggle",...this._config};return}this._haForm=void 0;let e=document.createElement("div");e.className="fallback-form";let t=(n,i)=>{let o=document.createElement("div");o.className="field";let a=document.createElement("label");a.textContent=He.get(n)??n;let d=document.createElement("input");d.type="text",d.name=n,d.value=i,d.addEventListener("change",()=>this.emitChange({[n]:d.value.trim()})),o.append(a,d),e.appendChild(o)},r=(n,i,o)=>{let a=document.createElement("div");a.className="field";let d=document.createElement("label");d.textContent=He.get(n)??n;let l=document.createElement("select");l.name=n;for(let[h,b]of o){let c=document.createElement("option");c.value=h,c.textContent=b,h===i&&(c.selected=!0),l.appendChild(c)}l.addEventListener("change",()=>this.emitChange({[n]:l.value})),a.append(d,l),e.appendChild(a)};t("entity",String(this._config.entity??"")),t("name",String(this._config.name??"")),r("profile",String(this._config.profile??"generic"),[["generic","Generic Heat Pump"],["daikin_p1p2","Daikin Altherma (P1P2MQTT)"]]),r("background_style",String(this._config.background_style??"soft_fade"),[["soft_fade","Soft Fade"],["neutral","Neutral Flat"]]),r("language",String(this._config.language??"auto"),[["auto","Auto"],["nl","Nederlands"],["en","English"],["de","Deutsch"],["fr","Fran\xE7ais"]]),this.hostDiv.replaceChildren(e)}};var ze={status:{heating:"VERWARMEN",cooling:"KOELEN",dhw:"HEET WATER",standby:"STAND-BY",off:"UIT",space_off:"CV UIT",boiler_off:"BOILER UIT",error:"STORING [E]",warning:"WAARSCHUWING [W]",protection:"BEVEILIGING [P]",unavailable:"NIET BESCHIKBAAR"},modes:{off:"Uit",heat:"Verwarmen",cool:"Koelen",auto:"Auto",heat_cool:"Auto",dry:"Ontvochtigen",fan_only:"Ventileren"},badges:{defrost:"DEFROST",buh:"BUH",low_pressure:"LAGE DRUK",code_prefix:"CODE"},labels:{target:"Doel",off_sub:"Warmtepomp uit",dhw_only_sub:"Alleen heet water",all_off_sub:"Alles uit",dhw_toggle_on:"Heet water: Aan",dhw_toggle_off:"Heet water: Uit",popup_space:"RUIMTE",popup_dhw:"HEET WATER",all_off_action:"Alles uit",boiler_off_tag:"uit",outside:"Buiten",boiler:"Boiler",room:"Kamer",flow:"Flow",pressure:"Druk",lwt:"Aanvoer",rwt:"Retour",delta_t:"\u0394T",compressor:"Compressor",power:"Vermogen",confirm_prompt:"Bevestig",write_failed:"Instellen mislukt",close:"Sluiten",error_details:"Storingdetails",cause:"Oorzaak",peek_boiler_hint:"Tik voor boiler",peek_room_hint:"Tik voor kamer"},aria:{more_info:"Meer informatie",mode_menu:"Modus kiezen",decrease_temp:"Temperatuur lager",increase_temp:"Temperatuur hoger",decrease_heat:"Verwarm-doel lager",increase_heat:"Verwarm-doel hoger",decrease_cool:"Koel-doel lager",increase_cool:"Koel-doel hoger",decrease_boiler:"Boiler-doel lager",increase_boiler:"Boiler-doel hoger",slider_temp:"Doeltemperatuur",slider_heat:"Verwarm-doeltemperatuur",slider_cool:"Koel-doeltemperatuur",slider_boiler:"Boiler-doeltemperatuur"}};var Ie={status:{heating:"HEATING",cooling:"COOLING",dhw:"HOT WATER",standby:"STANDBY",off:"OFF",space_off:"HEATING OFF",boiler_off:"BOILER OFF",error:"FAULT [E]",warning:"WARNING [W]",protection:"PROTECTION [P]",unavailable:"UNAVAILABLE"},modes:{off:"Off",heat:"Heat",cool:"Cool",auto:"Auto",heat_cool:"Auto",dry:"Dry",fan_only:"Fan"},badges:{defrost:"DEFROST",buh:"BUH",low_pressure:"LOW PRESSURE",code_prefix:"CODE"},labels:{target:"Target",off_sub:"Heat pump off",dhw_only_sub:"Hot water only",all_off_sub:"All off",dhw_toggle_on:"Hot water: On",dhw_toggle_off:"Hot water: Off",popup_space:"SPACE",popup_dhw:"HOT WATER",all_off_action:"All off",boiler_off_tag:"off",outside:"Outside",boiler:"Boiler",room:"Room",flow:"Flow",pressure:"Pressure",lwt:"Leaving",rwt:"Return",delta_t:"\u0394T",compressor:"Compressor",power:"Power",confirm_prompt:"Confirm",write_failed:"Update failed",close:"Close",error_details:"Fault details",cause:"Cause",peek_boiler_hint:"Tap for boiler",peek_room_hint:"Tap for room"},aria:{more_info:"More info",mode_menu:"Select mode",decrease_temp:"Decrease temperature",increase_temp:"Increase temperature",decrease_heat:"Decrease heating target",increase_heat:"Increase heating target",decrease_cool:"Decrease cooling target",increase_cool:"Increase cooling target",decrease_boiler:"Decrease boiler target",increase_boiler:"Increase boiler target",slider_temp:"Target temperature",slider_heat:"Heating target temperature",slider_cool:"Cooling target temperature",slider_boiler:"Boiler target temperature"}};var Ve={status:{heating:"HEIZEN",cooling:"K\xDCHLEN",dhw:"WARMWASSER",standby:"STAND-BY",off:"AUS",space_off:"HEIZUNG AUS",boiler_off:"SPEICHER AUS",error:"ST\xD6RUNG [E]",warning:"WARNUNG [W]",protection:"SCHUTZ [P]",unavailable:"NICHT VERF\xDCGBAR"},modes:{off:"Aus",heat:"Heizen",cool:"K\xFChlen",auto:"Auto",heat_cool:"Auto",dry:"Entfeuchten",fan_only:"L\xFCften"},badges:{defrost:"ABTAUEN",buh:"HEIZSTAB",low_pressure:"DRUCK NIEDRIG",code_prefix:"CODE"},labels:{target:"Soll",off_sub:"W\xE4rmepumpe aus",dhw_only_sub:"Nur Warmwasser",all_off_sub:"Alles aus",dhw_toggle_on:"Warmwasser: Ein",dhw_toggle_off:"Warmwasser: Aus",popup_space:"RAUM",popup_dhw:"WARMWASSER",all_off_action:"Alles aus",boiler_off_tag:"aus",outside:"Au\xDFen",boiler:"Speicher",room:"Raum",flow:"Durchfluss",pressure:"Druck",lwt:"Vorlauf",rwt:"R\xFCcklauf",delta_t:"\u0394T",compressor:"Verdichter",power:"Leistung",confirm_prompt:"Best\xE4tigen",write_failed:"\xC4nderung fehlgeschlagen",close:"Schlie\xDFen",error_details:"St\xF6rungsdetails",cause:"Ursache",peek_boiler_hint:"Tippen f\xFCr Speicher",peek_room_hint:"Tippen f\xFCr Raum"},aria:{more_info:"Mehr Infos",mode_menu:"Modus w\xE4hlen",decrease_temp:"Temperatur senken",increase_temp:"Temperatur erh\xF6hen",decrease_heat:"Heizziel senken",increase_heat:"Heizziel erh\xF6hen",decrease_cool:"K\xFChlziel senken",increase_cool:"K\xFChlziel erh\xF6hen",decrease_boiler:"Speicherziel senken",increase_boiler:"Speicherziel erh\xF6hen",slider_temp:"Zieltemperatur",slider_heat:"Heiz-Zieltemperatur",slider_cool:"K\xFChl-Zieltemperatur",slider_boiler:"Speicher-Zieltemperatur"}};var Ue={status:{heating:"CHAUFFAGE",cooling:"REFROIDISSEMENT",dhw:"EAU CHAUDE",standby:"VEILLE",off:"ARR\xCAT",space_off:"CHAUFF. ARR\xCAT",boiler_off:"BALLON ARR\xCAT",error:"D\xC9FAUT [E]",warning:"ALERTE [W]",protection:"PROTECTION [P]",unavailable:"INDISPONIBLE"},modes:{off:"Arr\xEAt",heat:"Chauffer",cool:"Refroidir",auto:"Auto",heat_cool:"Auto",dry:"D\xE9shumidifier",fan_only:"Ventiler"},badges:{defrost:"D\xC9GIVRAGE",buh:"APPOINT",low_pressure:"PRESSION BASSE",code_prefix:"CODE"},labels:{target:"Cible",off_sub:"Pompe \xE0 chaleur arr\xEAt\xE9e",dhw_only_sub:"Eau chaude seule",all_off_sub:"Tout arr\xEAt\xE9",dhw_toggle_on:"Eau chaude : On",dhw_toggle_off:"Eau chaude : Arr\xEAt",popup_space:"PI\xC8CE",popup_dhw:"EAU CHAUDE",all_off_action:"Tout arr\xEAter",boiler_off_tag:"arr\xEAt",outside:"Ext.",boiler:"Ballon",room:"Pi\xE8ce",flow:"D\xE9bit",pressure:"Pression",lwt:"D\xE9part",rwt:"Retour",delta_t:"\u0394T",compressor:"Compresseur",power:"Puissance",confirm_prompt:"Confirmer",write_failed:"\xC9chec mise \xE0 jour",close:"Fermer",error_details:"D\xE9tails du d\xE9faut",cause:"Cause",peek_boiler_hint:"Toucher pour ballon",peek_room_hint:"Toucher pour pi\xE8ce"},aria:{more_info:"Plus d'infos",mode_menu:"Choisir le mode",decrease_temp:"Baisser la temp\xE9rature",increase_temp:"Monter la temp\xE9rature",decrease_heat:"Baisser la consigne chauffage",increase_heat:"Monter la consigne chauffage",decrease_cool:"Baisser la consigne froid",increase_cool:"Monter la consigne froid",decrease_boiler:"Baisser la consigne ballon",increase_boiler:"Monter la consigne ballon",slider_temp:"Temp\xE9rature cible",slider_heat:"Consigne chauffage",slider_cool:"Consigne refroidissement",slider_boiler:"Consigne ballon ECS"}};var Pe=new Map([["nl",ze],["en",Ie],["de",Ve],["fr",Ue]]),ft=new Map([["nl","nl-NL"],["en","en-US"],["de","de-DE"],["fr","fr-FR"]]);function Ke(s,e){if(s&&s!=="auto"&&Pe.has(s))return s;let t=(e??"").toLowerCase().split(/[-_]/)[0];return Pe.has(t)?t:"en"}function fe(s){return Pe.get(s)??Ie}function D(s,e,t=1,r){let n=ft.get(e)??"en-US";return r==="comma_decimal"||r==="space_comma"?n="nl-NL":r==="decimal_comma"&&(n="en-US"),new Intl.NumberFormat(n,{minimumFractionDigits:t,maximumFractionDigits:t,useGrouping:!1}).format(s)}var Ge={_unknown:{title:"Onbekende storing",cause:"Raadpleeg het Daikin binnenpaneel (MMI) of de installateurshandleiding voor deze code."},"7H-*":{title:"Debietstoring",cause:"Onvoldoende waterdoorstroming. Controleer waterdruk, ontluchting, vuilfilter en circulatiepomp."},"7H-01":{title:"Algemene debietstoring",cause:"Flowschakelaar sluit niet; controleer vuilfilter, lucht in leidingen en circulatiepomp."},"7H-04":{title:"Debietstoring tijdens SWW",cause:"Onvoldoende waterdoorstroming tijdens warmwaterbereiding. Controleer driewegklep en druk."},"7H-05":{title:"Debietstoring tijdens CV",cause:"Onvoldoende waterdoorstroming tijdens ruimteverwarming. Controleer afsluiters, druk en filter."},"7H-06":{title:"Debietstoring tijdens koelen/defrost",cause:"Onvoldoende waterdoorstroming tijdens koelen of ontdooien. Controleer druk en circulatie."},"7H-08":{title:"Debietstoring / Pomp afwijking",cause:"Circulatiepomp meldt afwijking of gebrek aan feedback tijdens werking. Controleer pomp, voeding en waterdruk."},"U0-00":{title:"Koudemiddel tekort",cause:"Onvoldoende koudemiddel of lekkage in het circuit. Neem contact op met een F-gassen monteur."},"U2-*":{title:"Voedingsspanning afwijking",cause:"Netspanning te laag/hoog of faseprobleem op de buitenunit of printplaat."},"U2-00":{title:"Voedingsspanning afwijking",cause:"Netspanningsdip of afwijking op de hoofdvoeding van de inverter."},"U2-01":{title:"Voedingsspanning te laag/onbalans",cause:"Spanningsval of fase-onbalans op de elektrische aansluiting."},"U4-00":{title:"Communicatiestoring binnen/buiten",cause:"Geen datacommunicatie tussen binnendeel en buitendeel. Controleer bekabeling en zekeringen."},"U5-00":{title:"Communicatie bedieningspaneel",cause:"Verbinding tussen kamerthermostaat / MMI en binnendeel onderbroken."},"80-01":{title:"Sensor inkomend water storing",cause:"Temperatuursensor retourwater (buitendeel) defect of los."},"81-00":{title:"Sensor uittredend water storing",cause:"Aanvoerwatersensor (R2T) afwijkend of onderbroken."},"89-*":{title:"Warmtewisselaar vorstbeveiliging",cause:"Vorstbeveiliging geactiveerd tijdens defrost, SWW of verwarmen. Controleer waterdebiet."},"89-01":{title:"Vorstbeveiliging tijdens defrost",cause:"Watertemperatuur te ver gezakt tijdens ontdooien. Controleer waterflow en systeemvolume."},"89-02":{title:"Vorstbeveiliging tijdens SWW",cause:"Bevriezingsrisico wisselaar tijdens warmwaterbedrijf."},"89-03":{title:"Vorstbeveiliging tijdens CV",cause:"Bevriezingsrisico wisselaar tijdens ruimteverwarming."},"8F-00":{title:"Watertemperatuur SWW te hoog",cause:"Uittredende watertemperatuur tijdens warmwaterbereiding te hoog."},"A5-00":{title:"Hogedruk / vorstbeveiliging buitenunit",cause:"Buitenunit hogedrukpiek of vorstbeveiliging aangesproken."},"AH-00":{title:"Desinfectiecyclus mislukt",cause:"Legionella-/desinfectiecyclus van het boilervat niet volledig afgerond."},"AJ-03":{title:"SWW opwarmtijd overschreden",cause:"Boilervat bereikte doeltemperatuur niet binnen maximale tijd. Controleer warmteafname of BUH."},"C0-00":{title:"Flowsensor storing",cause:"Hardwarestoring of kortsluiting in de flowsensor."},"C4-00":{title:"Wisselaarsensor (R3T) storing",cause:"Temperatuursensor warmtewisselaar defect of los."},"C5-00":{title:"Wisselaarsensor storing",cause:"Temperatuursensor koudemiddel/wisselaar buiten bereik."},"E1-00":{title:"Printplaat buitenunit defect",cause:"Interne fout op de inverter-printplaat van het buitendeel."},"E3-00":{title:"Hogedrukschakelaar aangesproken",cause:"Hogedrukbeveiliging geactiveerd; controleer doorstroming en ontluchting."},"E5-00":{title:"Compressor oververhitting / blokkade",cause:"Invertercompressor oververhit of geblokkeerd."},"E6-00":{title:"Compressor opstartstoring",cause:"Compressor start niet normaal op; controleer voeding en inverter."},"E7-00":{title:"Buitenunit ventilator storing",cause:"Ventilatormotor buitendeel geblokkeerd (ijs/obstakel) of defect."},"FA-00":{title:"Hogedrukschakelaar actief",cause:"Abnormaal hoge persdruk gedetecteerd in het koudemiddelcircuit."},"HC-00":{title:"Boilertemperatuursensor storing",cause:"Boilersensor (R5T) defect, los of buiten meetbereik."},"HJ-10":{title:"Waterdruksensor storing",cause:"Druksensor cv-circuit defect of verkeerde meetwaarde."}};var Re={_unknown:{title:"Unknown fault",cause:"Check the Daikin indoor MMI controller or service manual for this error code."},"7H-*":{title:"Water flow error",cause:"Insufficient water circulation. Check system pressure, air vents, strainer filter, and pump."},"7H-01":{title:"General flow error",cause:"Flow switch did not close; inspect strainer filter, trapped air, and circulation pump."},"7H-04":{title:"Flow error during DHW",cause:"Insufficient water flow during domestic hot water heating. Check 3-way valve and pressure."},"7H-05":{title:"Flow error during heating",cause:"Insufficient water flow during space heating. Check zone valves, pressure, and filter."},"7H-06":{title:"Flow error during cooling/defrost",cause:"Insufficient water flow during cooling or defrost cycle. Check pressure and circulation."},"7H-08":{title:"Flow error / Pump abnormality",cause:"Circulation pump feedback abnormality during operation. Inspect pump, wiring, and water pressure."},"U0-00":{title:"Refrigerant shortage",cause:"Low refrigerant charge or circuit leak. Contact a certified HVAC technician."},"U2-*":{title:"Power supply abnormality",cause:"Mains voltage drop, surge, or phase imbalance on the outdoor unit or inverter PCB."},"U2-00":{title:"Power supply abnormality",cause:"Main power supply voltage drop or inverter PCB voltage fault."},"U2-01":{title:"Supply undervoltage / imbalance",cause:"Mains undervoltage or phase imbalance detected."},"U4-00":{title:"Indoor/outdoor communication error",cause:"Transmission lost between indoor hydrobox and outdoor unit. Check cabling and breakers."},"U5-00":{title:"User interface communication error",cause:"Communication lost between room controller / MMI and indoor unit."},"80-01":{title:"Entering water sensor fault",cause:"Outdoor unit return water thermistor abnormality."},"81-00":{title:"Leaving water sensor fault",cause:"Leaving water thermistor (R2T) abnormality or open circuit."},"89-*":{title:"Heat exchanger freeze protection",cause:"Freeze-up protection triggered during defrost, DHW, or heating. Verify water flow."},"89-01":{title:"Freeze protection during defrost",cause:"Water temperature dropped too low during defrost. Check flow rate and buffer volume."},"89-02":{title:"Freeze protection during DHW",cause:"Heat exchanger freeze protection triggered during hot water operation."},"89-03":{title:"Freeze protection during heating",cause:"Heat exchanger freeze protection triggered during space heating."},"8F-00":{title:"DHW outlet temperature too high",cause:"Abnormal increase in leaving water temperature during DHW operation."},"A5-00":{title:"High pressure / freeze protection",cause:"Outdoor unit high-pressure peak cut or freeze protection activated."},"AH-00":{title:"Disinfection cycle failed",cause:"DHW tank disinfection function did not complete successfully."},"AJ-03":{title:"DHW heat-up time exceeded",cause:"DHW tank took too long to reach target temperature. Check draw-off or backup heater."},"C0-00":{title:"Flow sensor malfunction",cause:"Flow sensor hardware fault or wiring short."},"C4-00":{title:"Heat exchanger sensor (R3T) fault",cause:"Heat exchanger thermistor fault or disconnected lead."},"C5-00":{title:"Heat exchanger thermistor fault",cause:"Refrigerant/exchanger temperature sensor out of range."},"E1-00":{title:"Outdoor PCB defect",cause:"Internal malfunction on outdoor unit inverter PCB."},"E3-00":{title:"High pressure switch activated",cause:"High-pressure protection tripped; verify water circulation and air bleed."},"E5-00":{title:"Compressor overheat / lock",cause:"Inverter compressor motor overheated or locked."},"E6-00":{title:"Compressor startup fault",cause:"Compressor failed to start normally; inspect power supply and inverter."},"E7-00":{title:"Outdoor fan motor fault",cause:"Outdoor unit fan motor blocked (ice/debris) or defective."},"FA-00":{title:"High pressure switch tripped",cause:"Abnormally high discharge pressure detected in refrigerant circuit."},"HC-00":{title:"DHW tank sensor fault",cause:"Tank temperature sensor (R5T) malfunction or disconnected."},"HJ-10":{title:"Water pressure sensor fault",cause:"Hydraulic water pressure sensor abnormality."}};var je={_unknown:{title:"Unbekannte St\xF6rung",cause:"Pr\xFCfen Sie das Daikin Innenger\xE4t (MMI) oder das Servicehandbuch f\xFCr diesen Fehlercode."},"7H-*":{title:"Durchflussst\xF6rung",cause:"Unzureichender Wasserdurchfluss. Wasserdruck, Entl\xFCftung, Schmutzfilter und Pumpe pr\xFCfen."},"7H-01":{title:"Allgemeine Durchflussst\xF6rung",cause:"Str\xF6mungsschalter schlie\xDFt nicht; Schmutzfilter, Luft im System und Umw\xE4lzpumpe pr\xFCfen."},"7H-04":{title:"Durchflussst\xF6rung bei Warmwasser",cause:"Geringer Wasserdurchfluss bei Warmwasserbereitung. 3-Wege-Ventil und Druck pr\xFCfen."},"7H-05":{title:"Durchflussst\xF6rung beim Heizen",cause:"Geringer Wasserdurchfluss im Heizbetrieb. Ventile, Druck und Filter pr\xFCfen."},"7H-06":{title:"Durchflussst\xF6rung K\xFChlen/Abtauen",cause:"Geringer Wasserdurchfluss beim K\xFChlen oder Abtauen."},"7H-08":{title:"Durchflussst\xF6rung / Pumpenfehler",cause:"Abweichung der Umw\xE4lzpumpe im Betrieb. Pumpe, Stromversorgung und Wasserdruck pr\xFCfen."},"U0-00":{title:"K\xE4ltemittelmangel",cause:"Zu wenig K\xE4ltemittel oder Leckage im K\xE4ltekreis. Fachbetrieb kontaktieren."},"U2-*":{title:"Spannungsversorgungsfehler",cause:"Netzspannungsabfall oder Phasenfehler am Au\xDFenger\xE4t / Inverter."},"U2-00":{title:"Spannungsversorgungsfehler",cause:"Spannungseinbruch der Hauptstromversorgung oder Inverterplatine."},"U2-01":{title:"Unterspannung / Phasenfehler",cause:"Unterspannung oder Phasenunsymmetrie erkannt."},"U4-00":{title:"Kommunikationsfehler Innen/Au\xDFen",cause:"Datenverbindung zwischen Innen- und Au\xDFenger\xE4t unterbrochen."},"U5-00":{title:"Kommunikation Bedienteil",cause:"Verbindung zwischen Raumregler / MMI und Innenger\xE4t gest\xF6rt."},"80-01":{title:"R\xFCcklauff\xFChler gest\xF6rt",cause:"Temperaturf\xFChler Wassereintritt am Au\xDFenger\xE4t fehlerhaft."},"81-00":{title:"Vorlauff\xFChler (R2T) gest\xF6rt",cause:"Temperaturf\xFChler Wasseraustritt (R2T) fehlerhaft oder unterbrochen."},"89-*":{title:"Frostschutz W\xE4rmetauscher",cause:"Frostschutz w\xE4hrend Abtauen, Warmwasser oder Heizen ausgel\xF6st."},"89-01":{title:"Frostschutz beim Abtauen",cause:"Wassertemperatur beim Abtauen zu stark abgesunken."},"89-02":{title:"Frostschutz bei Warmwasser",cause:"Frostschutz am W\xE4rmetauscher w\xE4hrend Warmwasserbetrieb."},"89-03":{title:"Frostschutz beim Heizen",cause:"Frostschutz am W\xE4rmetauscher w\xE4hrend Heizbetrieb."},"8F-00":{title:"Warmwasser-Vorlauf zu hoch",cause:"Ungew\xF6hnlich hohe Austrittstemperatur im Warmwasserbetrieb."},"A5-00":{title:"Hochdruck- / Frostschutz Au\xDFenger\xE4t",cause:"Hochdruckspitze oder Frostschutz am Au\xDFenger\xE4t ausgel\xF6st."},"AH-00":{title:"Desinfektionszyklus fehlgeschlagen",cause:"Legionellenschutz des Warmwasserspeichers nicht abgeschlossen."},"AJ-03":{title:"Warmwasser-Aufheizzeit \xFCberschritten",cause:"Speicher erreichte Solltemperatur nicht rechtzeitig."},"C0-00":{title:"Durchflusssensor defekt",cause:"Hardwarefehler oder Kurzschluss am Durchflusssensor."},"C4-00":{title:"W\xE4rmetauscherf\xFChler (R3T) defekt",cause:"Temperaturf\xFChler am W\xE4rmetauscher gest\xF6rt."},"C5-00":{title:"W\xE4rmetauscherf\xFChler gest\xF6rt",cause:"K\xE4ltemittel-/W\xE4rmetauscherf\xFChler au\xDFerhalb des Bereichs."},"E1-00":{title:"Platine Au\xDFenger\xE4t defekt",cause:"Interner Fehler der Inverterplatine im Au\xDFenger\xE4t."},"E3-00":{title:"Hochdruckschalter ausgel\xF6st",cause:"Hochdruckschutz aktiv; Durchfluss und Entl\xFCftung pr\xFCfen."},"E5-00":{title:"Verdichter \xFCberhitzt / blockiert",cause:"Inverter-Verdichter \xFCberhitzt oder blockiert."},"E6-00":{title:"Verdichter-Anlaufst\xF6rung",cause:"Verdichter startet nicht ordnungsgem\xE4\xDF."},"E7-00":{title:"Ventilator Au\xDFenger\xE4t gest\xF6rt",cause:"L\xFCftermotor blockiert (Eis/Fremdk\xF6rper) oder defekt."},"FA-00":{title:"Hochdruckschalter aktiv",cause:"Ungew\xF6hnlich hoher Druck im K\xE4ltekreis erkannt."},"HC-00":{title:"Speicherf\xFChler (R5T) gest\xF6rt",cause:"Warmwasserspeicher-Temperaturf\xFChler defekt oder getrennt."},"HJ-10":{title:"Wasserdrucksensor gest\xF6rt",cause:"Abweichung am hydraulischen Wasserdrucksensor."}};var Ze={_unknown:{title:"Erreur inconnue",cause:"Consultez le panneau int\xE9rieur Daikin (MMI) ou le manuel technique pour ce code."},"7H-*":{title:"D\xE9faut de d\xE9bit d'eau",cause:"Circulation d'eau insuffisante. V\xE9rifiez la pression, la purge, le filtre et le circulateur."},"7H-01":{title:"D\xE9faut g\xE9n\xE9ral de d\xE9bit",cause:"Le contr\xF4leur de d\xE9bit ne ferme pas ; v\xE9rifiez filtre, air et pompe."},"7H-04":{title:"D\xE9faut de d\xE9bit en mode ECS",cause:"D\xE9bit insuffisant pendant la production d'eau chaude. V\xE9rifiez la vanne 3 voies."},"7H-05":{title:"D\xE9faut de d\xE9bit en chauffage",cause:"D\xE9bit insuffisant en mode chauffage. V\xE9rifiez vannes, pression et filtre."},"7H-06":{title:"D\xE9faut de d\xE9bit refroidissement/d\xE9givrage",cause:"D\xE9bit insuffisant pendant le refroidissement ou le d\xE9givrage."},"7H-08":{title:"D\xE9faut de d\xE9bit / Anomalie pompe",cause:"Anomalie du circulateur en fonctionnement. V\xE9rifiez pompe, alimentation et pression."},"U0-00":{title:"Manque de fluide frigorig\xE8ne",cause:"Charge insuffisante ou fuite de r\xE9frig\xE9rant. Contactez un technicien qualifi\xE9."},"U2-*":{title:"Anomalie d'alimentation \xE9lectrique",cause:"Chute de tension ou d\xE9s\xE9quilibre de phase sur l'unit\xE9 ext\xE9rieure."},"U2-00":{title:"Anomalie d'alimentation",cause:"Baisse de tension secteur ou d\xE9faut carte inverter."},"U2-01":{title:"Sous-tension / d\xE9s\xE9quilibre",cause:"Sous-tension ou d\xE9s\xE9quilibre de phase d\xE9tect\xE9."},"U4-00":{title:"Erreur de communication int./ext.",cause:"Perte de transmission entre l'unit\xE9 int\xE9rieure et ext\xE9rieure."},"U5-00":{title:"Erreur communication thermostat",cause:"Perte de communication avec l'interface utilisateur / MMI."},"80-01":{title:"D\xE9faut sonde eau entrante",cause:"Thermistance d'eau retour d\xE9fectueuse sur l'unit\xE9 ext\xE9rieure."},"81-00":{title:"D\xE9faut sonde eau sortante (R2T)",cause:"Thermistance d\xE9part d'eau (R2T) d\xE9fectueuse ou coup\xE9e."},"89-*":{title:"Protection antigel \xE9changeur",cause:"Protection antigel d\xE9clench\xE9e. V\xE9rifiez le d\xE9bit d'eau."},"89-01":{title:"Antigel pendant d\xE9givrage",cause:"Temp\xE9rature d'eau trop basse pendant le d\xE9givrage."},"89-02":{title:"Antigel pendant ECS",cause:"Protection antigel activ\xE9e en production d'eau chaude."},"89-03":{title:"Antigel pendant chauffage",cause:"Protection antigel activ\xE9e en mode chauffage."},"8F-00":{title:"Temp\xE9rature ECS trop \xE9lev\xE9e",cause:"\xC9l\xE9vation anormale de la temp\xE9rature d'eau en mode ECS."},"A5-00":{title:"Haute pression / antigel ext\xE9rieur",cause:"Coupure haute pression ou protection antigel sur l'unit\xE9 ext\xE9rieure."},"AH-00":{title:"\xC9chec cycle d\xE9sinfection",cause:"Le cycle anti-l\xE9gionellose du ballon ECS ne s'est pas termin\xE9."},"AJ-03":{title:"Temps de chauffe ECS d\xE9pass\xE9",cause:"Le ballon n'a pas atteint la consigne dans le temps imparti."},"C0-00":{title:"D\xE9faut capteur de d\xE9bit",cause:"D\xE9faillance mat\xE9rielle ou court-circuit du d\xE9bitm\xE8tre."},"C4-00":{title:"D\xE9faut sonde \xE9changeur (R3T)",cause:"Sonde de temp\xE9rature \xE9changeur d\xE9fectueuse ou d\xE9branch\xE9e."},"C5-00":{title:"D\xE9faut thermistance \xE9changeur",cause:"Sonde de temp\xE9rature fluide hors plage."},"E1-00":{title:"Carte unit\xE9 ext\xE9rieure d\xE9fectueuse",cause:"D\xE9faut interne de la carte inverter ext\xE9rieure."},"E3-00":{title:"Pressostat haute pression activ\xE9",cause:"S\xE9curit\xE9 haute pression d\xE9clench\xE9e ; v\xE9rifiez d\xE9bit et purge."},"E5-00":{title:"Surchauffe / blocage compresseur",cause:"Compresseur inverter en surchauffe ou bloqu\xE9."},"E6-00":{title:"D\xE9faut d\xE9marrage compresseur",cause:"\xC9chec de d\xE9marrage du compresseur."},"E7-00":{title:"D\xE9faut ventilateur ext\xE9rieur",cause:"Moteur ventilateur bloqu\xE9 (glace/obstacle) ou d\xE9fectueux."},"FA-00":{title:"Pressostat haute pression d\xE9clench\xE9",cause:"Pression de refoulement anormalement \xE9lev\xE9e."},"HC-00":{title:"D\xE9faut sonde ballon ECS (R5T)",cause:"Sonde de temp\xE9rature du ballon d\xE9fectueuse ou d\xE9connect\xE9e."},"HJ-10":{title:"D\xE9faut capteur pression d'eau",cause:"Anomalie du capteur de pression hydraulique."}};var _t=new Map([["nl",Ge],["en",Re],["de",je],["fr",Ze]]),vt=new Map([["U4-00","warning"],["U2-00","warning"],["U2-01","warning"],["AH-00","warning"],["AJ-03","warning"],["89-01","protection"],["89-02","protection"],["89-03","protection"]]),yt=new Map([[1,"A"],[2,"C"],[3,"E"],[4,"H"],[5,"F"],[6,"J"],[7,"L"],[8,"P"],[9,"U"],[10,"9"],[11,"8"],[12,"7"]]),Ct=new Map([[0,"0"],[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"],[7,"7"],[8,"8"],[9,"9"],[10,"A"],[11,"H"],[12,"C"],[13,"J"],[14,"E"],[15,"F"]]),Et=new Set(["","OK","ON","OFF","NO","NA","N/A","NONE","0","00","00-00","UNKNOWN","UNAVAILABLE","NULL"]),kt=/^[ACEHFJLPU987][0-9AHCJEF](-\d{2})?$/;function Ye(s){return _t.get(s)??Re}function Xe(s){return Object.prototype.hasOwnProperty.call(s,"_unknown")?s._unknown:{title:"Unknown fault",cause:"Check Daikin MMI controller."}}function De(s,e){if(s==null)return null;if(typeof s=="number")return!Number.isInteger(s)||s<0||s>255?null:s;if(typeof s!="string")return null;let t=s.trim();if(!t)return null;let r=t.toLowerCase();if(r==="unknown"||r==="unavailable"||r==="none"||r==="null")return null;let n;if(/^0x[0-9a-f]+$/i.test(t))n=Number.parseInt(t.slice(2),16);else if(e==="hex"){if(!/^[0-9a-f]+$/i.test(t))return null;n=Number.parseInt(t,16)}else{if(!/^\d+$/.test(t))return null;n=Number.parseInt(t,10)}return!Number.isInteger(n)||n<0||n>255?null:n}function qe(s){return s===1?"error":s===2?"warning":s===8?"protection":"error"}function Te(s,e="en",t){let r=Ye(e),n=Xe(r),i=s.trim().toUpperCase(),o,a=!1;if(Object.prototype.hasOwnProperty.call(r,i)&&i!=="_unknown")o=r[i],a=!0;else{let h=`${i.slice(0,2)}-*`;i.length>=2&&Object.prototype.hasOwnProperty.call(r,h)&&(o=r[h],a=!0)}let d=t??vt.get(i)??"error",l=o??n;return{active:!0,severity:d,code:i,title:l.title,cause:l.cause,known:a}}function Oe(s){let e=s.locale??"en",t=De(s.code1,s.radix);if(t===null)return null;if(t===0)return{active:!1};let r=qe(t),n=Ye(e),i=Xe(n),o=De(s.code2,s.radix);if(o===null)return{active:!0,severity:r,code:"UNKNOWN",title:i.title,cause:i.cause,known:!1};let a=o>>4&15,d=o&15,l=yt.get(a),h=Ct.get(d);if(!l||!h){let f=`0x${o.toString(16).toUpperCase().padStart(2,"0")}`;return{active:!0,severity:r,code:f,title:i.title,cause:i.cause,known:!1}}let b=`${l}${h}`,c=De(s.subcode,s.radix);if(c===null)return Te(b,e,r);let u=(c>>2).toString().padStart(2,"0");return Te(`${b}-${u}`,e,r)}function Be(s,e="en",t="daikin_p1p2"){let r=(s??"").trim().toUpperCase();return Et.has(r)?{active:!1}:t==="daikin_p1p2"?kt.test(r)?Te(r,e):{active:!1}:{active:!0,severity:"error",code:r,title:r,cause:"",known:!1}}var xt={heating:["heating"],cooling:["cooling"],dhw:["dhw","hot_water","water_heating"],standby:["standby","idle"],off:["off"]},Je=["heating","cooling","dhw","standby","off"],Dt=new Set(["heat_cool","auto","heat","cool"]);function ye(s){if(s===!1)return"off";if(s===!0)return"on";if(typeof s=="string"){let e=s.trim().toLowerCase();return e.length>0?e:null}return null}function et(s){if(!s||typeof s!="object")throw new Error("Invalid card configuration");if(typeof s.entity!="string"||!s.entity.trim())throw new Error('Configuration requires a valid "entity" (climate.*)');let e=structuredClone(s),t=e.profile==="daikin_p1p2"?"daikin_p1p2":"generic",r=e.language&&["auto","nl","en","de","fr"].includes(e.language)?e.language:"auto",n=e.background_style==="neutral"?"neutral":"soft_fade",i=Number(e.debounce_ms),o=Number.isFinite(i)?Math.max(200,Math.min(2e3,Math.round(i))):700,a=e.dhw_control==="boiler"||e.dhw_control==="room"?e.dhw_control:"toggle",d=typeof e.show_dhw=="boolean"?e.show_dhw:"auto",l=e.error_code_format==="dec"?"dec":"hex",h=typeof e.water_pressure_min=="number"&&Number.isFinite(e.water_pressure_min)?e.water_pressure_min:.8,b=new Set;if(Array.isArray(e.confirm_modes))for(let S of e.confirm_modes){let Y=ye(S);Y&&b.add(Y)}let c;if(Array.isArray(e.hvac_modes)){let S=[];for(let Y of e.hvac_modes){let I=ye(Y);I&&!S.includes(I)&&S.push(I)}S.length>0&&(c=S)}let u=new Map;for(let S of Je)u.set(S,[...xt[S]]);if(e.action_map&&typeof e.action_map=="object"){let S=e.action_map;for(let Y of Object.keys(S)){let I=ye(Y);if(!I||!Je.includes(I))continue;let de=I,he=S[Y];if(!Array.isArray(he))continue;let ge=[];for(let be of he){let oe=ye(be);oe&&ge.push(oe)}u.set(de,ge)}}let f=new Map;for(let[S,Y]of u.entries())for(let I of Y)f.set(I,S);let p=S=>typeof S=="string"&&S.trim().length>0?S.trim():void 0,w=e.entity.trim(),E=p(e.action_entity),R=p(e.defrost_entity),M=p(e.buh_entity),O=p(e.dhw_climate),k=p(e.dhw_temp_entity),g=p(e.dhw_enabled_entity),L=p(e.error_code1_entity),_=p(e.error_code2_entity),H=p(e.error_subcode_entity),te=p(e.error_entity),G=p(e.outside_temp_entity),V=p(e.power_entity),B=p(e.flow_entity),$=p(e.water_pressure_entity),ne=p(e.leaving_water_entity),Z=p(e.return_water_entity),z=p(e.compressor_entity??e.compressor_rpm_entity),se=new Set([w]);for(let S of[E,R,M,O,k,g,L,_,H,te,G,V,B,$,ne,Z,z])S&&se.add(S);return{raw:e,entity:w,name:p(e.name),profile:t,language:r,backgroundStyle:n,debounceMs:o,minDeadband:typeof e.min_deadband=="number"&&Number.isFinite(e.min_deadband)&&e.min_deadband>=0?e.min_deadband:void 0,minTempOverride:typeof e.min_temp=="number"&&Number.isFinite(e.min_temp)?e.min_temp:void 0,maxTempOverride:typeof e.max_temp=="number"&&Number.isFinite(e.max_temp)?e.max_temp:void 0,stepOverride:typeof e.step=="number"&&Number.isFinite(e.step)&&e.step>0?e.step:void 0,confirmModes:b,hvacModesFilter:c,actionEntity:E,actionAliasMap:f,defrostEntity:R,buhEntity:M,dhwClimate:O,dhwTempEntity:k,dhwEnabledEntity:g,dhwControl:a,showDhw:d,errorCodeFormat:l,errorCode1Entity:L,errorCode2Entity:_,errorSubcodeEntity:H,errorEntity:te,outsideTempEntity:G,powerEntity:V,flowEntity:B,waterPressureEntity:$,waterPressureMin:h,leavingWaterEntity:ne,returnWaterEntity:Z,compressorEntity:z,watchedEntities:Array.from(se)}}function ee(s){if(!s)return!1;let e=(s.state??"").trim().toLowerCase();return e!==""&&e!=="unavailable"&&e!=="unknown"}function x(s){if(typeof s=="number")return Number.isFinite(s)?s:null;if(typeof s=="string"){let e=s.trim();if(!e)return null;let t=Number(e);return Number.isFinite(t)?t:null}return null}function Tt(s,e){let t=typeof e=="string"?e.trim().toLowerCase():"bar";return t===""||t==="bar"?s:t==="kpa"?s/100:t==="mpa"?s*10:t==="psi"?s*.0689476:null}function me(s,e,t,r,n){let i=Math.ceil((r-e)/t-1e-9),o=Math.floor((n-e)/t+1e-9);if(o<i)return null;let a=Math.round((s-e)/t),d=Math.max(i,Math.min(o,a));return Math.round((e+d*t)*1e3)/1e3}function Ce(s,e){let t=e.tempUnit==="\xB0F",r=e.isDhw?t?86:30:t?59:15,n=e.isDhw?t?140:60:t?86:30,i=e.isDhw||t?1:.5,o=s?.attributes??{},a=e.minOverride??x(o.min_temp)??r,d=e.maxOverride??x(o.max_temp)??n,l=e.stepOverride??x(o.target_temp_step)??i,h=e.minDeadbandConfig??(t?2:1),b=Number.isFinite(a)&&Number.isFinite(d)&&d>a&&Number.isFinite(l)&&l>0,c=b?Math.round(Math.max(0,Math.ceil(h/l-1e-9))*l*1e3)/1e3:0,u={writable:!1,uiKind:"none",servicePayloadKind:"none",min:b?a:r,max:b?d:n,step:b?l:i,effectiveDeadband:c,canEditLow:!1,canEditHigh:!1};if(!ee(s)||!b)return u;let f=(s.state??"").trim().toLowerCase(),p=x(o.supported_features)??0,w=(p&1)!==0,E=(p&2)!==0;if(f==="off"||!w&&!E)return u;let R=x(o.temperature),M=x(o.target_temp_low),O=x(o.target_temp_high),k=R!==null,g=M!==null,L=O!==null;if(E&&g&&L&&(!w||f==="heat_cool"||f==="auto"||!k)){if(!Dt.has(f)||d-a+1e-9<c)return u;let H=Math.min(d,O-c),te=Math.max(a,M+c),G=me(M,a,l,a,H)!==null,V=me(O,a,l,te,d)!==null,B="none",$=!1,ne=!1;f==="heat_cool"||f==="auto"?(B="dual",$=G,ne=V):f==="heat"?(B="single_low",$=G):f==="cool"&&(B="single_high",ne=V);let Z=$||ne;return{writable:Z,uiKind:B,servicePayloadKind:Z?"range":"none",min:a,max:d,step:l,effectiveDeadband:c,canEditLow:$,canEditHigh:ne,lowBounds:G?[a,H]:void 0,highBounds:V?[te,d]:void 0}}return w&&k&&!(E&&(f==="heat_cool"||f==="auto"&&(g||L)))?{writable:!0,uiKind:"single",servicePayloadKind:"single",min:a,max:d,step:l,effectiveDeadband:c,canEditLow:!1,canEditHigh:!1}:u}function Ne(s){if(!ee(s))return!1;let e=s.state.trim().toLowerCase();if(e==="on"||e==="true"||e==="1")return!0;let t=x(e);return t!==null&&t>0}function St(s,e,t){if(e.profile==="daikin_p1p2"&&e.errorCode1Entity){let r=s.states[e.errorCode1Entity],n=e.errorCode2Entity?s.states[e.errorCode2Entity]:void 0,i=e.errorSubcodeEntity?s.states[e.errorSubcodeEntity]:void 0,o=Oe({code1:r?.state,code2:n?.state,subcode:i?.state,radix:e.errorCodeFormat,locale:t});if(o!==null)return o.active?o:null}if(e.errorEntity){let r=s.states[e.errorEntity],n=Be(r?.state,t,e.profile);return n.active?n:null}return null}function Qe(s,e,t,r){let n=typeof e=="string"?e.trim():"W",i=n.toLowerCase();return i==="kw"?`${D(s,t,1,r)} kW`:i==="w"||i===""?Math.abs(s)>=1e3?`${D(s/1e3,t,1,r)} kW`:`${Math.round(s)} W`:`${D(s,t,1,r)} ${n}`}function tt(s,e,t={}){let r=Ke(e.language,s.locale?.language),n=fe(r),i=s.locale?.number_format,o=s.themes?.darkMode??!0,a=s.config?.unit_system?.temperature==="\xB0F"?"\xB0F":"\xB0C",d=s.states[e.entity],l=e.dhwClimate?s.states[e.dhwClimate]:void 0,h=e.dhwTempEntity?s.states[e.dhwTempEntity]:void 0,b=e.name??(typeof d?.attributes?.friendly_name=="string"&&d.attributes.friendly_name.trim()?d.attributes.friendly_name.trim():e.entity),c=St(s,e,r),u=e.waterPressureEntity?s.states[e.waterPressureEntity]:void 0,f=ee(u)?x(u.state):null,p=f!==null?Tt(f,u?.attributes?.unit_of_measurement):null,w=p!==null&&p<e.waterPressureMin,E=e.flowEntity?s.states[e.flowEntity]:void 0,R=ee(E)?x(E.state):null,M=e.buhEntity?Ne(s.states[e.buhEntity]):!1,O=!!(e.dhwClimate||e.dhwTempEntity||e.dhwEnabledEntity),k=e.showDhw===!1?!1:e.showDhw===!0?!0:O,g=k?(ee(h)?x(h.state):null)??(ee(l)?x(l.attributes?.current_temperature):null):null,L=k&&ee(l)?x(l.attributes?.temperature):null,_=e.dhwEnabledEntity?s.states[e.dhwEnabledEntity]:void 0,H=null;k&&(ee(l)?H=l.state.trim().toLowerCase()!=="off":ee(_)&&(H=Ne(_)));let te=k&&ee(l)&&Array.isArray(l.attributes?.hvac_modes)?l.attributes.hvac_modes.map(y=>ye(y)).filter(y=>y!==null):[],G=k&&te.includes("off")&&te.some(y=>y!=="off");if(!ee(d)){let y=Ce(void 0,{tempUnit:a,isDhw:!1});return{available:!1,title:b,tempUnit:a,locale:r,isDark:o,activeView:"room",controlledEntityId:void 0,targetSpec:y,ringMode:"unavailable",actionKind:"unavailable",roomHvacMode:"unavailable",availableModes:[],currentTemp:null,targetTemp:null,targetLow:null,targetHigh:null,roomCurrentTemp:null,roomTargetLabel:null,boilerTemp:g,boilerTarget:L,dhwEnabled:H,dhwSupportsOff:G,offCombination:"none",canPeekBoiler:!1,canPeekRoom:!1,defrostActive:!1,buhActive:M,lowPressureActive:w,waterPressureBar:p,flowRate:R,error:c,subBadges:[],footerItems:[],peekItems:[]}}let V=d.state.trim().toLowerCase(),B=d.attributes??{},$=Array.isArray(B.hvac_modes)?B.hvac_modes.map(y=>ye(y)).filter(y=>y!==null):[],ne=e.hvacModesFilter?e.hvacModesFilter.filter(y=>$.includes(y)):$,Z=typeof B.hvac_action=="string"?B.hvac_action.trim().toLowerCase():"",z=null,se=!1;if(e.actionEntity){let y=s.states[e.actionEntity];if(ee(y)){let le=e.actionAliasMap.get(y.state.trim().toLowerCase());le&&(z=le)}}z===null&&Z&&(Z==="heating"||Z==="preheating"?z="heating":Z==="cooling"?z="cooling":Z==="defrosting"?(z="heating",se=!0):Z==="idle"||Z==="drying"||Z==="fan"?z="standby":Z==="off"&&(z="off")),z===null&&(z=V==="off"?"off":"standby"),z==="off"&&V!=="off"&&(z="standby");let S=se||(e.defrostEntity?Ne(s.states[e.defrostEntity]):!1),Y=k&&z==="dhw",I="room";Y?e.dhwControl==="room"||e.dhwControl==="toggle"&&t.viewOverride==="room"?I="room":I="dhw":k&&t.viewOverride==="dhw"&&(l||h)&&(I="dhw");let de=Ce(d,{tempUnit:a,isDhw:!1,minOverride:e.minTempOverride,maxOverride:e.maxTempOverride,stepOverride:e.stepOverride,minDeadbandConfig:e.minDeadband}),he=Ce(l,{tempUnit:a,isDhw:!0}),ge=I==="dhw"?he:de,be=I==="dhw"?he.writable?e.dhwClimate:void 0:de.writable?e.entity:void 0,oe=x(B.current_temperature),we=x(B.temperature),ae=x(B.target_temp_low),ce=x(B.target_temp_high),P=null;de.uiKind==="dual"&&ae!==null&&ce!==null?P=`${D(ae,r,1,i)}\xB0\u2013${D(ce,r,1,i)}\xB0`:de.uiKind==="single_low"&&ae!==null?P=`${D(ae,r,1,i)}\xB0`:de.uiKind==="single_high"&&ce!==null?P=`${D(ce,r,1,i)}\xB0`:we!==null?P=`${D(we,r,1,i)}\xB0`:ae!==null&&(P=`${D(ae,r,1,i)}\xB0`);let A="none";V==="off"?A=H===!0?"space_only":"all_off":H===!1&&(A="dhw_only");let F,T,K=y=>y==="heat"?"heat":y==="cool"?"cool":y==="auto"||y==="heat_cool"?"auto":y==="off"?"off":"heat";c&&c.severity==="error"?(F="error",T="error"):I==="dhw"?H===!1&&!Y?(F="off",T="off"):(F="dhw",T=Y?"dhw":"standby"):V==="off"?(F="off",T="off"):(F=K(V),z==="heating"?T="heating":z==="cooling"?T="cooling":z==="dhw"?T="dhw":T="standby");let X=[];c&&X.push({kind:c.severity,label:`${n.badges.code_prefix} ${c.code}`,detail:c.title}),S&&X.length<2&&X.push({kind:"defrost",label:n.badges.defrost}),M&&X.length<2&&X.push({kind:"buh",label:n.badges.buh}),w&&X.length<2&&X.push({kind:"low_pressure",label:`${n.badges.low_pressure} (${D(p,r,1,i)} bar)`});let J=[],ue=e.outsideTempEntity?s.states[e.outsideTempEntity]:void 0,W=ee(ue)?x(ue.state):null,j=e.powerEntity?s.states[e.powerEntity]:void 0,q=ee(j)?x(j.state):null,U=I==="dhw"&&(e.dhwControl==="toggle"||!Y),N=I==="room"&&e.dhwControl==="toggle"&&!!(l||h);if(I==="dhw"){if(oe!==null){let y=P?`${D(oe,r,1,i)}\xB0 / ${P}`:`${D(oe,r,1,i)}\xB0`;J.push({key:"room",label:n.labels.room,value:y,interactive:U?"toggle_room":void 0})}W!==null&&J.push({key:"outside",label:n.labels.outside,value:`${D(W,r,1,i)}\xB0`}),q!==null&&J.push({key:"power",label:"",value:Qe(q,j?.attributes?.unit_of_measurement,r,i)})}else if(W!==null&&J.push({key:"outside",label:n.labels.outside,value:`${D(W,r,1,i)}\xB0`}),c&&p!==null)J.push({key:"pressure",label:"",value:`${D(p,r,1,i)} bar`}),R!==null&&J.push({key:"flow",label:"",value:`${D(R,r,1,i)} L/min`});else if(S&&R!==null){if(g!==null){let y=`${D(g,r,0,i)}\xB0${H===!1?` (${n.labels.boiler_off_tag})`:""}`;J.push({key:"boiler",label:n.labels.boiler,value:y,interactive:N?"toggle_boiler":void 0})}J.push({key:"flow",label:"",value:`${D(R,r,0,i)} L/min`})}else if(q!==null&&J.push({key:"power",label:"",value:Qe(q,j?.attributes?.unit_of_measurement,r,i)}),g!==null){let y=`${D(g,r,0,i)}\xB0${H===!1?` (${n.labels.boiler_off_tag})`:""}`;J.push({key:"boiler",label:n.labels.boiler,value:y,interactive:N?"toggle_boiler":void 0})}let Q=[],Ee=e.leavingWaterEntity?s.states[e.leavingWaterEntity]:void 0,ke=e.returnWaterEntity?s.states[e.returnWaterEntity]:void 0,_e=ee(Ee)?x(Ee.state):null,ve=ee(ke)?x(ke.state):null;_e!==null&&Q.push({key:"lwt",label:n.labels.lwt,value:`${D(_e,r,1,i)}\xB0`}),ve!==null&&Q.push({key:"rwt",label:n.labels.rwt,value:`${D(ve,r,1,i)}\xB0`}),_e!==null&&ve!==null&&Q.push({key:"delta_t",label:n.labels.delta_t,value:`${D(_e-ve,r,1,i)}\xB0`}),R!==null&&Q.push({key:"flow",label:n.labels.flow,value:`${D(R,r,1,i)} L/min`}),p!==null&&Q.push({key:"pressure",label:n.labels.pressure,value:`${D(p,r,2,i)} bar`});let pe=e.compressorEntity?s.states[e.compressorEntity]:void 0;if(ee(pe)){let y=x(pe.state);if(y!==null){let le=typeof pe.attributes?.unit_of_measurement=="string"&&pe.attributes.unit_of_measurement.trim()?` ${pe.attributes.unit_of_measurement.trim()}`:"";Q.push({key:"compressor",label:n.labels.compressor,value:`${D(y,r,0,i)}${le}`})}}return{available:!0,title:b,tempUnit:a,locale:r,isDark:o,activeView:I,controlledEntityId:be,targetSpec:ge,ringMode:F,actionKind:T,roomHvacMode:V,availableModes:ne,currentTemp:I==="dhw"?g:oe,targetTemp:I==="dhw"?L:we,targetLow:I==="dhw"?null:ae,targetHigh:I==="dhw"?null:ce,roomCurrentTemp:oe,roomTargetLabel:P,boilerTemp:g,boilerTarget:L,dhwEnabled:H,dhwSupportsOff:G,offCombination:A,canPeekBoiler:N,canPeekRoom:U,defrostActive:S,buhActive:M,lowPressureActive:w,waterPressureBar:p,flowRate:R,error:c,subBadges:X,footerItems:J,peekItems:Q}}var At=12e3,Ft=1500,Mt=1e4,Se=class{cb;generationSeq=0;pendingByEntity=new Map;debounceTimers=new Map;echoTimers=new Map;dragDraft=null;focusZoomValue=null;focusZoomEntityId=null;focusZoomTimer=null;viewOverride=null;peekTimer=null;deferredPeekClear=!1;writeErrorNotice=null;writeErrorTimer=null;constructor(e){this.cb=e}getViewOverride(){return this.viewOverride}getDragDraft(){return this.dragDraft}getFocusZoom(e){return!e||this.focusZoomEntityId!==e?null:this.focusZoomValue}getWriteErrorNotice(){return this.writeErrorNotice}hasActiveInteraction(){if(this.dragDraft!==null)return!0;for(let e of this.pendingByEntity.values())if(e.dirty)return!0;return!1}getPending(e){if(e)return this.pendingByEntity.get(e)}getEffectiveSetpoints(e,t,r,n){if(!e)return{temperature:t,low:r,high:n};let i=this.pendingByEntity.get(e),o=i?.temperature??t,a=i?.targetTempLow??r,d=i?.targetTempHigh??n;return this.dragDraft&&this.dragDraft.entityId===e&&(this.dragDraft.handle==="temperature"&&(o=this.dragDraft.draftValue),this.dragDraft.handle==="low"&&(a=this.dragDraft.draftValue),this.dragDraft.handle==="high"&&(d=this.dragDraft.draftValue)),{temperature:o,low:a,high:d}}reconcileWithHass(e){for(let[t,r]of this.pendingByEntity.entries()){if(r.dirty)continue;let n=e.states[t];if(n){if(r.payloadKind==="single"&&r.temperature!==void 0){let i=x(n.attributes?.temperature);i!==null&&Math.abs(i-r.temperature)<.01&&this.clearPendingRecord(t)}else if(r.payloadKind==="range"&&r.targetTempLow!==void 0&&r.targetTempHigh!==void 0){let i=x(n.attributes?.target_temp_low),o=x(n.attributes?.target_temp_high);i!==null&&o!==null&&Math.abs(i-r.targetTempLow)<.01&&Math.abs(o-r.targetTempHigh)<.01&&this.clearPendingRecord(t)}}}}setViewOverride(e){this.abortDragWithoutWrite(),this.flushAllDirty(),this.clearPeekTimer(),this.deferredPeekClear=!1,this.viewOverride=e,e!==null&&this.armPeekTimer(),this.cb.onChange()}armPeekTimer(){this.clearPeekTimer(),this.peekTimer=setTimeout(()=>{if(this.peekTimer=null,this.hasActiveInteraction()){this.deferredPeekClear=!0;return}this.viewOverride=null,this.deferredPeekClear=!1,this.cb.onChange()},Mt)}restartPeekTimerIfActive(){this.viewOverride!==null&&(this.deferredPeekClear=!1,this.armPeekTimer())}clearPeekTimer(){this.peekTimer!==null&&(clearTimeout(this.peekTimer),this.peekTimer=null)}triggerFocusZoom(e,t,r=!1){this.focusZoomEntityId=e,this.focusZoomValue=t,this.focusZoomTimer!==null&&(clearTimeout(this.focusZoomTimer),this.focusZoomTimer=null),r||(this.focusZoomTimer=setTimeout(()=>{this.focusZoomTimer=null,this.focusZoomValue=null,this.focusZoomEntityId=null,this.cb.onChange()},Ft))}stepSetpoint(e,t,r,n){if(!t.writable||t.servicePayloadKind==="none")return!1;let o=this.cb.getHass()?.states[e];if(!o)return!1;let a=this.getEffectiveSetpoints(e,x(o.attributes?.temperature),x(o.attributes?.target_temp_low),x(o.attributes?.target_temp_high));if(t.servicePayloadKind==="single"){if(r!=="temperature"||a.temperature===null)return!1;let c=n.absolute!==void 0?n.absolute:a.temperature+(n.delta??0),u=me(c,t.min,t.step,t.min,t.max);if(u===null||Math.abs(u-a.temperature)<1e-6)return!1;let f=this.pendingByEntity.get(e),p=++this.generationSeq;return this.pendingByEntity.set(e,{entityId:e,payloadKind:"single",generation:p,temperature:u,dirty:!0,dispatchedAt:f?.dispatchedAt}),this.restartPeekTimerIfActive(),this.triggerFocusZoom(e,u,!1),this.armDebounce(e),this.cb.onChange(),!0}if(a.low===null||a.high===null)return!1;let d=a.low,l=a.high;if(r==="low"){if(!t.canEditLow)return!1;let c=Math.min(t.max,l-t.effectiveDeadband),u=n.absolute!==void 0?n.absolute:d+(n.delta??0),f=me(u,t.min,t.step,t.min,c);if(f===null||Math.abs(f-d)<1e-6)return!1;d=f}else if(r==="high"){if(!t.canEditHigh)return!1;let c=Math.max(t.min,d+t.effectiveDeadband),u=n.absolute!==void 0?n.absolute:l+(n.delta??0),f=me(u,t.min,t.step,c,t.max);if(f===null||Math.abs(f-l)<1e-6)return!1;l=f}else return!1;let h=this.pendingByEntity.get(e),b=++this.generationSeq;return this.pendingByEntity.set(e,{entityId:e,payloadKind:"range",generation:b,targetTempLow:d,targetTempHigh:l,dirty:!0,dispatchedAt:h?.dispatchedAt}),this.restartPeekTimerIfActive(),this.triggerFocusZoom(e,r==="low"?d:l,!1),this.armDebounce(e),this.cb.onChange(),!0}startDrag(e,t,r,n,i){return this.dragDraft!==null||!r.writable||r.servicePayloadKind==="none"||n==="low"&&!r.canEditLow||n==="high"&&!r.canEditHigh?!1:(this.clearDebounceTimer(t),this.dragDraft={pointerId:e,entityId:t,payloadKind:r.servicePayloadKind,handle:n,scaleMin:r.min,scaleMax:r.max,step:r.step,draftValue:i},this.restartPeekTimerIfActive(),this.triggerFocusZoom(t,i,!0),this.cb.onChange(),!0)}updateDrag(e,t,r){let n=this.dragDraft;if(!n||n.pointerId!==e)return;let o=this.cb.getHass()?.states[n.entityId],a=this.getEffectiveSetpoints(n.entityId,x(o?.attributes?.temperature),x(o?.attributes?.target_temp_low),x(o?.attributes?.target_temp_high)),d=n.scaleMin,l=n.scaleMax;n.payloadKind==="range"&&(n.handle==="low"&&a.high!==null?l=Math.min(n.scaleMax,a.high-r.effectiveDeadband):n.handle==="high"&&a.low!==null&&(d=Math.max(n.scaleMin,a.low+r.effectiveDeadband)));let h=me(t,n.scaleMin,n.step,d,l);h!==null&&(Math.abs(h-n.draftValue)<1e-6||(n.draftValue=h,this.triggerFocusZoom(n.entityId,h,!0),this.cb.onChange()))}endDrag(e){let t=this.dragDraft;if(!t||t.pointerId!==e)return;this.dragDraft=null;let n=this.cb.getHass()?.states[t.entityId],i=this.pendingByEntity.get(t.entityId),o=x(n?.attributes?.temperature),a=x(n?.attributes?.target_temp_low),d=x(n?.attributes?.target_temp_high),l=++this.generationSeq;if(t.payloadKind==="single"){let h=t.draftValue;o===null||Math.abs(h-o)>=1e-6?(this.pendingByEntity.set(t.entityId,{entityId:t.entityId,payloadKind:"single",generation:l,temperature:h,dirty:!0}),this.triggerFocusZoom(t.entityId,h,!1),this.dispatchPending(t.entityId)):(this.clearPendingRecord(t.entityId),this.triggerFocusZoom(t.entityId,h,!1))}else{let h=i?.targetTempLow??a,b=i?.targetTempHigh??d,c=t.handle==="low"?t.draftValue:h,u=t.handle==="high"?t.draftValue:b;c!==null&&u!==null&&(a===null||d===null||Math.abs(c-a)>=1e-6||Math.abs(u-d)>=1e-6?(this.pendingByEntity.set(t.entityId,{entityId:t.entityId,payloadKind:"range",generation:l,targetTempLow:c,targetTempHigh:u,dirty:!0}),this.triggerFocusZoom(t.entityId,t.draftValue,!1),this.dispatchPending(t.entityId)):(this.clearPendingRecord(t.entityId),this.triggerFocusZoom(t.entityId,t.draftValue,!1)))}this.maybeRunDeferredPeekClear(),this.cb.onChange()}cancelDrag(e){let t=this.dragDraft;if(!t||e!==void 0&&t.pointerId!==e)return;let r=t.entityId;this.dragDraft=null,this.focusZoomTimer!==null&&(clearTimeout(this.focusZoomTimer),this.focusZoomTimer=null),this.focusZoomValue=null,this.focusZoomEntityId=null;let n=this.pendingByEntity.get(r);n&&n.dirty?this.armDebounce(r):this.maybeRunDeferredPeekClear(),this.cb.onChange()}abortDragWithoutWrite(){this.dragDraft&&this.cancelDrag(this.dragDraft.pointerId)}armDebounce(e){this.clearDebounceTimer(e);let t=this.cb.getDebounceMs(),r=setTimeout(()=>{this.debounceTimers.delete(e),this.dispatchPending(e)},t);this.debounceTimers.set(e,r)}clearDebounceTimer(e){let t=this.debounceTimers.get(e);t!==void 0&&(clearTimeout(t),this.debounceTimers.delete(e))}clearEchoTimer(e){let t=this.echoTimers.get(e);t!==void 0&&(clearTimeout(t),this.echoTimers.delete(e))}clearPendingRecord(e){this.clearDebounceTimer(e),this.clearEchoTimer(e),this.pendingByEntity.delete(e)}maybeRunDeferredPeekClear(){this.deferredPeekClear&&!this.hasActiveInteraction()&&(this.deferredPeekClear=!1,this.viewOverride=null)}showWriteError(e){this.writeErrorNotice=e,this.writeErrorTimer!==null&&clearTimeout(this.writeErrorTimer),this.writeErrorTimer=setTimeout(()=>{this.writeErrorTimer=null,this.writeErrorNotice=null,this.cb.onChange()},4e3)}flushAllDirty(){let e=[];for(let[t,r]of this.pendingByEntity.entries())r.dirty&&e.push(t);for(let t of e)this.clearDebounceTimer(t),this.dispatchPending(t)}flushEntity(e){this.dragDraft?.entityId===e&&this.cancelDrag(this.dragDraft.pointerId);let t=this.pendingByEntity.get(e);t&&t.dirty&&(this.clearDebounceTimer(e),this.dispatchPending(e))}dispatchPending(e){let t=this.pendingByEntity.get(e);if(!t||!t.dirty)return;let r=this.cb.getHass(),n=this.cb.getTargetSpecForEntity(e);if(!r||!n||!n.writable||n.servicePayloadKind!==t.payloadKind){this.clearPendingRecord(e),this.showWriteError("write_failed"),this.maybeRunDeferredPeekClear(),this.cb.onChange();return}let i={entity_id:e};if(t.payloadKind==="single"){if(t.temperature===void 0){this.clearPendingRecord(e);return}i.temperature=t.temperature}else{if(t.targetTempLow===void 0||t.targetTempHigh===void 0){this.clearPendingRecord(e);return}i.target_temp_low=t.targetTempLow,i.target_temp_high=t.targetTempHigh}t.dirty=!1,t.dispatchedAt=Date.now();let o=t.generation;this.clearEchoTimer(e);let a=setTimeout(()=>{this.echoTimers.delete(e);let d=this.pendingByEntity.get(e);d&&d.generation===o&&!d.dirty&&(this.pendingByEntity.delete(e),this.cb.onChange())},At);this.echoTimers.set(e,a),Promise.resolve().then(()=>r.callService("climate","set_temperature",i)).then(()=>{this.maybeRunDeferredPeekClear(),this.cb.onChange()}).catch(d=>{let l=this.pendingByEntity.get(e);l&&l.generation===o&&(this.clearPendingRecord(e),this.showWriteError("write_failed"),this.cb.onError(e,d),this.maybeRunDeferredPeekClear(),this.cb.onChange())})}dispose(){this.abortDragWithoutWrite(),this.flushAllDirty();for(let e of this.debounceTimers.values())clearTimeout(e);for(let e of this.echoTimers.values())clearTimeout(e);this.debounceTimers.clear(),this.echoTimers.clear(),this.clearPeekTimer(),this.focusZoomTimer!==null&&(clearTimeout(this.focusZoomTimer),this.focusZoomTimer=null),this.writeErrorTimer!==null&&(clearTimeout(this.writeErrorTimer),this.writeErrorTimer=null)}};var Lt="http://www.w3.org/2000/svg";function C(s,e){let t=document.createElementNS(Lt,s);for(let[r,n]of Object.entries(e))t.setAttribute(r,n);return t}function re(s,e,t,r){let n=r*Math.PI/180;return[s+t*Math.cos(n),e+t*Math.sin(n)]}function We(s,e,t){let r=t-e;return r<=0?135:135+Math.max(0,Math.min(1,(s-e)/r))*270}function $e(s,e,t,r){let n=s-160,i=e-152,o=Math.hypot(n,i),a=Math.atan2(i,n)*180/Math.PI;a<0&&(a+=360);let d=a-135;d<0&&(d+=360);let l=d;d>270&&(l=d>=315?0:270);let h=Math.max(0,Math.min(1,l/270));return{value:t+h*(r-t),radius:o,angleDeg:a}}function Ht(s,e,t,r,n){let i=t,o=t*.28,a=`M ${s.toFixed(2)} ${(e-i).toFixed(2)} L ${(s+o).toFixed(2)} ${(e-o).toFixed(2)} L ${(s+i).toFixed(2)} ${e.toFixed(2)} L ${(s+o).toFixed(2)} ${(e+o).toFixed(2)} L ${s.toFixed(2)} ${(e+i).toFixed(2)} L ${(s-o).toFixed(2)} ${(e+o).toFixed(2)} L ${(s-i).toFixed(2)} ${e.toFixed(2)} L ${(s-o).toFixed(2)} ${(e-o).toFixed(2)} Z`;return C("path",{d:a,fill:r,opacity:n.toFixed(2),class:"frost-glint"})}function rt(s){let{uid:e,state:t,effTemp:r,effLow:n,effHigh:i,centerDisplay:o,centerColor:a,isZoomingTarget:d}=s,l=!t.isDark,{min:h,max:b,step:c,uiKind:u}=t.targetSpec,f=l?"#EA580C":"#FB923C",p=l?"#0284C7":"#38BDF8",w=l?"#7C3AED":"#C084FC",E=l?"#DC2626":"#EF4444",R=l?"#94A3B8":"#6B7280",M=l?"#0F172A":"#FFFFFF",O=l?"#0F172A":"#FFFFFF",k=C("svg",{viewBox:"0 0 320 310",class:`dial-svg${t.defrostActive?" is-defrost":""}`}),g=t.ringMode,L=t.actionKind,_=t.defrostActive&&g!=="error"&&g!=="off"&&g!=="unavailable";if(_){let P=C("defs",{}),A=g==="dhw"?w:l?"#F97316":"#FB923C",F=C("radialGradient",{id:`${e}-fa`,gradientUnits:"userSpaceOnUse",cx:String(160),cy:String(152),r:"130"});l?(F.appendChild(C("stop",{offset:"72%","stop-color":A})),F.appendChild(C("stop",{offset:"83%","stop-color":"#38BDF8"})),F.appendChild(C("stop",{offset:"93%","stop-color":"#7DD3FC"})),F.appendChild(C("stop",{offset:"100%","stop-color":"#BAE6FD"}))):(F.appendChild(C("stop",{offset:"73%","stop-color":A})),F.appendChild(C("stop",{offset:"84%","stop-color":"#38BDF8"})),F.appendChild(C("stop",{offset:"93%","stop-color":"#BAE6FD"})),F.appendChild(C("stop",{offset:"100%","stop-color":"#FFFFFF"})));let T=C("radialGradient",{id:`${e}-fi`,gradientUnits:"userSpaceOnUse",cx:String(160),cy:String(152),r:"126"});l?(T.appendChild(C("stop",{offset:"76%","stop-color":"#7DD3FC","stop-opacity":"0.22"})),T.appendChild(C("stop",{offset:"91%","stop-color":"#38BDF8","stop-opacity":"0.36"})),T.appendChild(C("stop",{offset:"100%","stop-color":"#7DD3FC","stop-opacity":"0.55"}))):(T.appendChild(C("stop",{offset:"78%","stop-color":"#38BDF8","stop-opacity":"0.16"})),T.appendChild(C("stop",{offset:"92%","stop-color":"#BAE6FD","stop-opacity":"0.34"})),T.appendChild(C("stop",{offset:"100%","stop-color":"#FFFFFF","stop-opacity":"0.55"})));let K=C("filter",{id:`${e}-fg`,x:"-25%",y:"-25%",width:"150%",height:"150%"});K.appendChild(C("feGaussianBlur",{stdDeviation:l?"2.2":"3.2",result:"b"}));let X=C("feMerge",{});X.appendChild(C("feMergeNode",{in:"b"})),X.appendChild(C("feMergeNode",{in:"SourceGraphic"})),K.appendChild(X),P.appendChild(F),P.appendChild(T),P.appendChild(K),k.appendChild(P)}let H=Math.max(1,Math.round((b-h)/c)),te=H>45?Math.ceil(H/36):1,G=u==="single"?r:u==="single_low"?n:u==="single_high"?i:r??n,V=u==="dual"?n:null,B=u==="dual"?i:null,$=t.currentTemp,ne=$!==null?Math.max(0,Math.min(H,Math.round(($-h)/c))):-1,Z=C("g",{class:"ticks-base"}),z=C("g",{class:_?"ticks-active frost-shimmer":"ticks-active",..._?{filter:`url(#${e}-fg)`}:{}}),se=C("g",{class:"ticks-detail"});for(let P=0;P<=H;P+=te){let A=h+P*c,F=We(A,h,b),T=Math.abs(A-Math.round(A))<.01,K=ne>=0&&Math.abs(P-ne)<te/2+.01&&te===1&&P===ne,X=G!==null&&u!=="dual"&&Math.abs(A-G)<c*.45,J=V!==null&&Math.abs(A-V)<c*.45,ue=B!==null&&Math.abs(A-B)<c*.45,W=T?123:120,j=T?101:104,q=T?6.2:5,U=O,N=l?.16:.18,Q=!1;if(g==="off"||g==="unavailable")U=R,N=T?.24:.16,K&&(j=98,W=125,q=6.8,N=.58);else if(g==="error")U=E,N=T?.8:.45,K&&(j=96,W=126,q=7.2,U=M,N=.95);else if(g==="auto"&&V!==null&&B!==null)J?(j=95,W=127,q=7.6,U=_?`url(#${e}-fa)`:f,N=1,Q=!0):ue?(j=95,W=127,q=7.6,U=p,N=1,Q=!0):K?(j=97,W=125,q=7,U=M,N=.96,Q=!0):L==="heating"&&$!==null&&$<=A&&A<=V?(j=99,W=124,q=6.8,U=_?`url(#${e}-fa)`:f,N=.95,Q=!0):L==="cooling"&&$!==null&&B<=A&&A<=$?(j=99,W=124,q=6.8,U=p,N=.95,Q=!0):A<V?(U=_?`url(#${e}-fi)`:f,N=_?1:L==="standby"?.46:.35):A>B?(U=p,N=L==="standby"?.46:.35):(U=O,N=l?.16:.19);else{let y=g==="cool"?p:g==="dhw"?w:f,le=$!==null&&G!==null&&A>=Math.min($,G)-.05&&A<=Math.max($,G)+.05;X?(j=95,W=127,q=7.8,U=_?`url(#${e}-fa)`:y,N=1,Q=!0):K?(j=97,W=125,q=7,U=M,N=.95,Q=!0):(L==="heating"||L==="cooling"||L==="dhw")&&le?(j=99,W=124,q=6.8,U=_?`url(#${e}-fa)`:y,N=.95,Q=!0):_?(U=`url(#${e}-fi)`,N=1):L==="standby"?(U=y,G!==null&&A<=G?N=T?.44:.32:N=T?.16:.11):(U=y,N=T?.24:.15)}let[Ee,ke]=re(160,152,j,F),[_e,ve]=re(160,152,W,F),pe=C("line",{x1:Ee.toFixed(2),y1:ke.toFixed(2),x2:_e.toFixed(2),y2:ve.toFixed(2),stroke:U,"stroke-width":q.toFixed(1),"stroke-linecap":"round",opacity:N.toFixed(2)});if(Q){if(z.appendChild(pe),_&&!K){let[y,le]=re(160,152,j+10,F),[Me,Le]=re(160,152,W-1,F);se.appendChild(C("line",{x1:y.toFixed(2),y1:le.toFixed(2),x2:Me.toFixed(2),y2:Le.toFixed(2),stroke:"#FFFFFF","stroke-width":"1.5","stroke-linecap":"round",opacity:l?"0.68":"0.74"}))}}else if(Z.appendChild(pe),_&&T){let[y,le]=re(160,152,W-4.5,F),[Me,Le]=re(160,152,W+.5,F);se.appendChild(C("line",{x1:y.toFixed(2),y1:le.toFixed(2),x2:Me.toFixed(2),y2:Le.toFixed(2),stroke:l?"#7DD3FC":"#E0F2FE","stroke-width":"2.0","stroke-linecap":"round",opacity:l?"0.62":"0.55"}))}}if(te>1&&$!==null&&g!=="unavailable"){let P=We($,h,b),[A,F]=re(160,152,97,P),[T,K]=re(160,152,125,P);z.appendChild(C("line",{x1:A.toFixed(2),y1:F.toFixed(2),x2:T.toFixed(2),y2:K.toFixed(2),stroke:g==="off"?R:M,"stroke-width":"7.0","stroke-linecap":"round",opacity:g==="off"?"0.58":"0.96"}))}if(_){let P=l?"#38BDF8":"#E0F2FE",A=[[.23,130,4.2],[.3,133,5],[.37,131,3.8],[.53,129,3.2],[.08,129,3],[.83,129,3]];for(let[F,T,K]of A){let[X,J]=re(160,152,T,135+F*270);se.appendChild(Ht(X,J,K,P,l?.72:.82))}}k.appendChild(Z),k.appendChild(z),k.appendChild(se);let S=C("g",{class:"dial-handles"}),Y=(P,A,F,T)=>{let K=We(P,h,b),[X,J]=re(160,152,136,K);if(te>1){let[ue,W]=re(160,152,95,K),[j,q]=re(160,152,127,K);S.appendChild(C("line",{x1:ue.toFixed(2),y1:W.toFixed(2),x2:j.toFixed(2),y2:q.toFixed(2),stroke:A,"stroke-width":"7.6","stroke-linecap":"round"}))}if(S.appendChild(C("circle",{cx:X.toFixed(2),cy:J.toFixed(2),r:"4.4",fill:A,class:"setpoint-dot"})),T){let[ue,W]=re(160,152,118,K);S.appendChild(C("circle",{cx:ue.toFixed(2),cy:W.toFixed(2),r:"22",fill:"transparent",class:"grab-handle","data-handle":F}))}};g!=="off"&&g!=="error"&&g!=="unavailable"&&(u==="dual"&&V!==null&&B!==null?(Y(V,f,"low",t.targetSpec.canEditLow),Y(B,p,"high",t.targetSpec.canEditHigh)):G!==null&&Y(G,u==="single_high"||g==="cool"?p:g==="dhw"?w:f,u==="single_low"?"low":u==="single_high"?"high":"temperature",t.targetSpec.writable)),k.appendChild(S);let[I,de]=re(160,152,136,132),[he,ge]=re(160,152,136,48),be=l?"#94A3B8":"#6B7280",oe=C("text",{x:(I-2).toFixed(1),y:(de+10).toFixed(1),"text-anchor":"middle","font-size":"10","font-weight":"600",fill:be});oe.textContent=`${Math.round(h)}\xB0`,k.appendChild(oe);let we=C("text",{x:(he+2).toFixed(1),y:(ge+10).toFixed(1),"text-anchor":"middle","font-size":"10","font-weight":"600",fill:be});we.textContent=`${Math.round(b)}\xB0`,k.appendChild(we);let ae=C("text",{x:String(160),y:String(170),"text-anchor":"middle","font-size":d?"52":"50","font-weight":"700","letter-spacing":"-1.5",fill:a,class:d?"center-temp is-zoom":"center-temp"});ae.textContent=o;let ce=C("tspan",{"font-size":"27","font-weight":"400",dy:"-17"});return ce.textContent="\xB0",ae.appendChild(ce),k.appendChild(ae),k}var It="http://www.w3.org/2000/svg";function v(s,e){let t=document.createElementNS(It,s);for(let[r,n]of Object.entries(e))t.setAttribute(r,n);return t}var nt="M12.9 2.3c.3 2.5-1.1 4.4-2.4 5.9-1.1 1.2-2.2 2.4-2.2 4.3 0 1.4.8 2.6 1.9 3.2-.4-.8-.5-1.7-.1-2.6.4-.9 1.2-1.5 1.8-2.2.3 1.4 1.3 2.3 1.9 3.3.5.9.6 2 .2 3 1.9-1.1 3.1-3.1 3.1-5.5 0-3.4-2.1-6.9-4.2-9.4zM12 22c-4.1 0-7.5-3.2-7.5-7.4 0-3.1 1.8-5.7 3.6-7.7 1.4-1.6 2.8-3.1 3.1-5.4.1-.5.7-.7 1.1-.4 3.4 2.6 7.2 7.5 7.2 13.5 0 4.2-3.4 7.4-7.5 7.4z";function it(s,e,t="2"){let r=v("g",{fill:"none",stroke:e,"stroke-width":t,"stroke-linecap":"round","stroke-linejoin":"round"}),n=[["12","2.2","12","21.8"],["3.5","7.1","20.5","16.9"],["20.5","7.1","3.5","16.9"]];for(let[o,a,d,l]of n)r.appendChild(v("line",{x1:o,y1:a,x2:d,y2:l}));let i=["9.3 4.7 12 7.2 14.7 4.7","14.7 19.3 12 16.8 9.3 19.3","5.0 10.8 8.3 9.9 7.5 6.5","19.0 13.2 15.7 14.1 16.5 17.5","16.5 6.5 15.7 9.9 19.0 10.8","7.5 17.5 8.3 14.1 5.0 13.2"];for(let o of i)r.appendChild(v("polyline",{points:o}));s.appendChild(r)}function ie(s,e,t="currentColor",r={}){let n=v("svg",{viewBox:"0 0 24 24",width:String(e),height:String(e),"aria-hidden":"true",focusable:"false"});switch(s){case"flame":n.appendChild(v("path",{d:nt,fill:t}));break;case"snow":it(n,t,"2");break;case"drop":n.appendChild(v("path",{d:"M12 2.4C12 2.4 5.5 9.6 5.5 14.5A6.5 6.5 0 0 0 12 21a6.5 6.5 0 0 0 6.5-6.5C18.5 9.6 12 2.4 12 2.4zm-2.3 13.8a3.2 3.2 0 0 1-1.9-2.9c0-.4.3-.7.7-.7s.7.3.7.7c0 .8.5 1.5 1.2 1.8.4.2.5.6.3 1-.2.3-.6.4-1 .1z",fill:t}));break;case"defrost":{let i=v("g",{fill:"none",stroke:t,"stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"});i.appendChild(v("line",{x1:"9.5",y1:"3",x2:"9.5",y2:"18.5"})),i.appendChild(v("line",{x1:"3",y1:"6.8",x2:"15.5",y2:"14"})),i.appendChild(v("line",{x1:"15.5",y1:"6.8",x2:"3",y2:"14"})),i.appendChild(v("polyline",{points:"7.4 5 9.5 7 11.6 5"})),i.appendChild(v("polyline",{points:"4.3 9.7 7 9.1 6.3 6.5"})),n.appendChild(i),n.appendChild(v("path",{d:"M18.2 12.2c0 0-3.3 3.7-3.3 6a3.3 3.3 0 0 0 6.6 0c0-2.3-3.3-6-3.3-6z",fill:t}));break}case"power":{let i=v("g",{fill:"none",stroke:t,"stroke-width":"2.2","stroke-linecap":"round"});i.appendChild(v("path",{d:"M18.36 6.64a9 9 0 1 1-12.73 0"})),i.appendChild(v("line",{x1:"12",y1:"2",x2:"12",y2:"12"})),n.appendChild(i);break}case"alert":{let i=v("g",{fill:"none",stroke:t,"stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"});i.appendChild(v("path",{d:"M10.3 3.9 1.8 18.5A2 2 0 0 0 3.5 21.5h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"})),i.appendChild(v("line",{x1:"12",y1:"9.5",x2:"12",y2:"14"})),i.appendChild(v("circle",{cx:"12",cy:"17.5",r:"0.9",fill:t})),n.appendChild(i);break}case"minus":n.appendChild(v("line",{x1:"6",y1:"12",x2:"18",y2:"12",stroke:t,"stroke-width":"2.5","stroke-linecap":"round"}));break;case"plus":{let i=v("g",{stroke:t,"stroke-width":"2.5","stroke-linecap":"round"});i.appendChild(v("line",{x1:"12",y1:"6",x2:"12",y2:"18"})),i.appendChild(v("line",{x1:"6",y1:"12",x2:"18",y2:"12"})),n.appendChild(i);break}case"dots":for(let i of["5","12","19"])n.appendChild(v("circle",{cx:"12",cy:i,r:"1.7",fill:t}));break;case"dry":n.appendChild(v("path",{d:"M12 2.5C12 2.5 6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5z",fill:"none",stroke:t,"stroke-width":"2"}));break;case"fan":{let i=v("g",{fill:"none",stroke:t,"stroke-width":"2","stroke-linecap":"round"});i.appendChild(v("circle",{cx:"12",cy:"12",r:"2.2"})),i.appendChild(v("path",{d:"M12 9.8C12 6 15.5 4 17 6.5S15 11.5 14.2 12"})),i.appendChild(v("path",{d:"M14.2 12c3.8 0 5.8 3.5 3.3 5s-5-2-5.5-2.8"})),i.appendChild(v("path",{d:"M12 14.2c0 3.8-3.5 5.8-5 3.3s2-5 2.8-5.5"})),i.appendChild(v("path",{d:"M9.8 12C6 12 4 8.5 6.5 7s5 2 5.5 2.8"})),n.appendChild(i);break}case"auto_split":{let i=r.uid??"a0",o=!!r.isLight,a=o?"#EA580C":"#FB923C",d=o?"#0284C7":"#38BDF8",l=o?"#334155":"#E5E7EB",h=v("defs",{}),b=v("clipPath",{id:`${i}-ca`});b.appendChild(v("polygon",{points:"0,0 21.6,0 0,21.6"}));let c=v("clipPath",{id:`${i}-cb`});c.appendChild(v("polygon",{points:"24,2.4 24,24 2.4,24"}));let u=v("linearGradient",{id:`${i}-sl`,x1:"0%",y1:"100%",x2:"100%",y2:"0%"});u.appendChild(v("stop",{offset:"0%","stop-color":a,"stop-opacity":"0.8"})),u.appendChild(v("stop",{offset:"50%","stop-color":l,"stop-opacity":"0.8"})),u.appendChild(v("stop",{offset:"100%","stop-color":d,"stop-opacity":"0.8"})),h.appendChild(b),h.appendChild(c),h.appendChild(u),n.appendChild(h);let f=v("g",{"clip-path":`url(#${i}-ca)`});f.appendChild(v("path",{d:nt,fill:a,transform:"translate(-1.6, -0.7)"})),n.appendChild(f);let p=v("g",{"clip-path":`url(#${i}-cb)`}),w=v("g",{transform:"translate(1.4, 0.9)"});it(w,d,"2.05"),p.appendChild(w),n.appendChild(p),n.appendChild(v("line",{x1:"3.4",y1:"20.6",x2:"20.6",y2:"3.4",stroke:`url(#${i}-sl)`,"stroke-width":"1.8","stroke-linecap":"round"}));break}}return n}var ot=`
:host {
  display: block;
  touch-action: pan-y;
  -webkit-tap-highlight-color: transparent;
  font-family: var(--paper-font-body1_-_font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
}

*, *::before, *::after {
  box-sizing: border-box;
}

.card {
  position: relative;
  border-radius: var(--ha-card-border-radius, 16px);
  border: 1px solid var(--htc-border);
  background: var(--htc-bg);
  color: var(--htc-text);
  padding: 15px 18px 13px 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: var(--ha-card-box-shadow, var(--htc-shadow));
  transition: background 0.45s ease, border-color 0.3s ease;
  user-select: none;
}

/* Dark theme tokens */
.card.theme-dark {
  --htc-surface: var(--ha-card-background, var(--card-background-color, #1C1D21));
  --htc-bg: var(--htc-surface);
  --htc-border: rgba(255, 255, 255, 0.08);
  --htc-shadow: 0 10px 26px rgba(0, 0, 0, 0.32);
  --htc-text: var(--primary-text-color, #F3F4F6);
  --htc-muted: var(--secondary-text-color, #9CA3AF);
  --htc-divider: rgba(255, 255, 255, 0.07);
  --htc-popup-bg: #25272F;
  --htc-popup-border: rgba(255, 255, 255, 0.15);
  --htc-orb-ring: #1C1D21;
  --htc-orb-fill: #22242C;
  --htc-heat: #FB923C;
  --htc-cool: #38BDF8;
  --htc-dhw: #C084FC;
  --htc-error: #F87171;
  --htc-warn: #FBBF24;
  --htc-off: #6B7280;
  --htc-frost: #BAE6FD;
}

/* Light theme tokens */
.card.theme-light {
  --htc-surface: var(--ha-card-background, var(--card-background-color, #FFFFFF));
  --htc-bg: var(--htc-surface);
  --htc-border: rgba(15, 23, 42, 0.09);
  --htc-shadow: 0 6px 20px rgba(15, 23, 42, 0.07);
  --htc-text: var(--primary-text-color, #0F172A);
  --htc-muted: var(--secondary-text-color, #64748B);
  --htc-divider: rgba(15, 23, 42, 0.08);
  --htc-popup-bg: #FFFFFF;
  --htc-popup-border: rgba(15, 23, 42, 0.14);
  --htc-orb-ring: #FFFFFF;
  --htc-orb-fill: #F8FAFC;
  --htc-heat: #EA580C;
  --htc-cool: #0284C7;
  --htc-dhw: #7C3AED;
  --htc-error: #DC2626;
  --htc-warn: #D97706;
  --htc-off: #94A3B8;
  --htc-frost: #0284C7;
}

/* Soft Fade background washes (default) */
.card.bg-soft_fade.theme-dark.fade-heating {
  background: radial-gradient(circle at 50% 42%, rgba(249, 115, 22, 0.14) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-dark.fade-cooling {
  background: radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.14) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-dark.fade-dhw {
  background: radial-gradient(circle at 50% 42%, rgba(168, 85, 247, 0.16) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-dark.fade-defrost {
  background: radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.13) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-dark.fade-error {
  background: radial-gradient(circle at 50% 42%, rgba(239, 68, 68, 0.15) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-heating {
  background: radial-gradient(circle at 50% 42%, rgba(234, 88, 12, 0.09) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-cooling {
  background: radial-gradient(circle at 50% 42%, rgba(2, 132, 199, 0.09) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-dhw {
  background: radial-gradient(circle at 50% 42%, rgba(124, 58, 237, 0.10) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-defrost {
  background: radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.09) 0%, var(--htc-surface) 68%);
}
.card.bg-soft_fade.theme-light.fade-error {
  background: radial-gradient(circle at 50% 42%, rgba(220, 38, 38, 0.09) 0%, var(--htc-surface) 68%);
}

/* Header */
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;
}

.card-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--htc-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.more-btn {
  background: transparent;
  border: none;
  color: var(--htc-muted);
  cursor: pointer;
  width: 36px;
  height: 36px;
  margin: -6px -8px -6px 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.more-btn:hover {
  background: rgba(128, 128, 128, 0.12);
}

.more-btn:focus-visible,
button:focus-visible,
[role="slider"]:focus-visible {
  outline: 2px solid var(--htc-cool);
  outline-offset: 2px;
}

/* Dial stage */
.dial-stage {
  position: relative;
  width: 100%;
  max-width: 320px;
  height: 344px;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  touch-action: pan-y;
}

.dial-svg {
  width: 320px;
  height: 310px;
  max-width: 100%;
  display: block;
  touch-action: pan-y;
}

.grab-handle {
  touch-action: none;
  cursor: grab;
}

.grab-handle:active {
  cursor: grabbing;
}

.center-temp {
  transition: opacity 0.2s ease;
}

/* Subtle frost shimmer animation on Defrost */
@keyframes htc-frost-shimmer {
  0%, 100% { opacity: 0.92; }
  50% { opacity: 1; }
}

.frost-shimmer {
  animation: htc-frost-shimmer 3.2s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .frost-shimmer,
  .card,
  .center-temp {
    animation: none !important;
    transition: none !important;
  }
}

/* Exact symmetrical vertical framing around dead-center temp (cy=152, gap=16px top & bottom) */
.sym-top {
  position: absolute;
  top: 103px;
  left: 0;
  right: 0;
  height: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  pointer-events: none;
}

.sym-bot {
  position: absolute;
  top: 186px;
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  text-align: center;
  pointer-events: none;
}

.target-line {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.15;
}

.badge-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 5px;
  pointer-events: auto;
}

.sub-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid transparent;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 3px 9px;
  border-radius: 999px;
  background: transparent;
  cursor: default;
}

.sub-badge.is-clickable {
  cursor: pointer;
}

.sub-badge.kind-defrost {
  background: rgba(56, 189, 248, 0.16);
  border-color: rgba(125, 211, 252, 0.50);
  color: var(--htc-frost);
}

.sub-badge.kind-error {
  background: rgba(239, 68, 68, 0.18);
  border-color: rgba(248, 113, 113, 0.52);
  color: var(--htc-error);
}

.sub-badge.kind-warning,
.sub-badge.kind-buh,
.sub-badge.kind-low_pressure {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(251, 191, 36, 0.48);
  color: var(--htc-warn);
}

.sub-badge.kind-protection {
  background: rgba(56, 189, 248, 0.15);
  border-color: rgba(251, 191, 36, 0.50);
  color: var(--htc-frost);
}

.err-desc {
  font-size: 10px;
  font-weight: 600;
  max-width: 128px;
  line-height: 1.25;
  color: var(--htc-error);
}

.write-notice {
  font-size: 10px;
  font-weight: 600;
  color: var(--htc-warn);
}

/* Hidden accessible keyboard sliders */
.sr-sliders {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

/* Sculpted Wing-Pill Control Dock */
.ctrl-row {
  position: absolute;
  bottom: 4px;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dock {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.wing,
.wing-split {
  height: 44px;
  display: flex;
  align-items: center;
  border: 1.4px solid transparent;
  overflow: hidden;
}

.wing {
  width: 82px;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  background: transparent;
}

.wing-split {
  width: 104px;
}

.wing-left {
  border-radius: 999px 10px 10px 999px;
  margin-right: -12px;
  padding-right: 12px;
}

.wing-right {
  border-radius: 10px 999px 999px 10px;
  margin-left: -12px;
  padding-left: 12px;
}

.split-half {
  flex: 1;
  min-width: 44px;
  height: 100%;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.split-div {
  width: 1px;
  height: 18px;
  flex-shrink: 0;
}

.wing:disabled,
.split-half:disabled {
  opacity: 0.34;
  cursor: not-allowed;
}

.wing:not(:disabled):active,
.split-half:not(:disabled):active {
  filter: brightness(1.18);
}

/* Mode-tinted wing palettes */
.tone-heat {
  background: rgba(251, 146, 60, 0.13);
  border-color: rgba(251, 146, 60, 0.36);
  color: var(--htc-heat);
}
.theme-light .tone-heat {
  background: rgba(234, 88, 12, 0.09);
  border-color: rgba(234, 88, 12, 0.32);
}

.tone-cool {
  background: rgba(56, 189, 248, 0.13);
  border-color: rgba(56, 189, 248, 0.36);
  color: var(--htc-cool);
}
.theme-light .tone-cool {
  background: rgba(2, 132, 199, 0.09);
  border-color: rgba(2, 132, 199, 0.32);
}

.tone-dhw {
  background: rgba(192, 132, 252, 0.14);
  border-color: rgba(192, 132, 252, 0.38);
  color: var(--htc-dhw);
}
.theme-light .tone-dhw {
  background: rgba(124, 58, 237, 0.09);
  border-color: rgba(124, 58, 237, 0.32);
}

.tone-off,
.tone-unavailable {
  background: rgba(148, 163, 184, 0.08);
  border-color: rgba(148, 163, 184, 0.22);
  color: var(--htc-off);
}

.tone-error {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.34);
  color: var(--htc-error);
}

/* Center circular mode orb */
.center-orb {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  position: relative;
  z-index: 2;
  padding: 2px;
  border: none;
  cursor: pointer;
  box-shadow: 0 0 0 4px var(--htc-orb-ring);
  display: flex;
  align-items: center;
  justify-content: center;
}

.orb-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--htc-orb-fill);
  display: flex;
  align-items: center;
  justify-content: center;
}

.center-orb.orb-heat {
  background: rgba(251, 146, 60, 0.62);
}
.center-orb.orb-cool {
  background: rgba(56, 189, 248, 0.62);
}
.center-orb.orb-dhw {
  background: rgba(192, 132, 252, 0.65);
}
.center-orb.orb-auto {
  background: linear-gradient(135deg, rgba(251, 146, 60, 0.75) 0%, rgba(251, 146, 60, 0.55) 48%, rgba(56, 189, 248, 0.55) 52%, rgba(56, 189, 248, 0.75) 100%);
}
.center-orb.orb-off,
.center-orb.orb-unavailable {
  background: rgba(148, 163, 184, 0.35);
}
.center-orb.orb-error {
  background: rgba(239, 68, 68, 0.65);
}

/* Foldable mode popup (1-row pill or 2-row stacked when DHW off-control is supported) */
.mode-popup {
  position: absolute;
  bottom: 58px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 5px 6px;
  border-radius: 999px;
  background: var(--htc-popup-bg);
  border: 1px solid var(--htc-popup-border);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.42);
  z-index: 20;
  white-space: nowrap;
}

.mode-popup.has-dhw-row {
  border-radius: 18px;
  padding: 8px 10px 7px 10px;
  gap: 5px;
}

.pop-section-title {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--htc-muted);
  text-align: center;
  line-height: 1;
  padding: 1px 0 2px 0;
}

.pop-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.pop-divider {
  width: 100%;
  height: 1px;
  margin: 2px 0;
  background: var(--htc-divider);
}

.pop-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 36px;
  padding: 5px 10px;
  border-radius: 999px;
  border: none;
  background: transparent;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--htc-muted);
  cursor: pointer;
}

.pop-item:hover {
  background: rgba(128, 128, 128, 0.12);
}

.pop-item.is-active {
  font-weight: 700;
  background: rgba(148, 163, 184, 0.20);
  color: var(--htc-text);
}

.pop-item.is-active-heat {
  background: rgba(251, 146, 60, 0.18);
}

.pop-item.is-active-cool {
  background: rgba(56, 189, 248, 0.18);
}

.pop-item.is-active-auto {
  background: linear-gradient(90deg, rgba(251, 146, 60, 0.16), rgba(56, 189, 248, 0.16));
}

.pop-item.is-dhw-active {
  font-weight: 700;
  color: var(--htc-text);
  background: rgba(192, 132, 252, 0.20);
}

.pop-item.is-confirm {
  background: rgba(239, 68, 68, 0.20);
  color: var(--htc-error);
  font-weight: 700;
}

/* Error Diagnostic Popover */
.error-popover {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 56px;
  background: var(--htc-popup-bg);
  border: 1px solid rgba(239, 68, 68, 0.45);
  border-radius: 14px;
  padding: 12px 14px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.50);
  z-index: 25;
  text-align: left;
}

.err-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.err-pop-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--htc-error);
}

.err-pop-close {
  background: transparent;
  border: 1px solid var(--htc-divider);
  border-radius: 999px;
  color: var(--htc-muted);
  font-size: 11px;
  padding: 3px 9px;
  cursor: pointer;
}

.err-pop-body {
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--htc-text);
}

.err-pop-meta {
  margin-top: 8px;
  font-size: 11px;
  color: var(--htc-muted);
  font-weight: 600;
}

/* Consolidated Bottom Telemetry Footer */
.card-footer {
  margin-top: 6px;
  padding-top: 10px;
  border-top: 1px solid var(--htc-divider);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 11.5px;
  color: var(--htc-muted);
  font-weight: 600;
  cursor: pointer;
}

.footer-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.footer-btn {
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: 2px 6px;
  margin: -2px -4px;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.footer-btn:hover {
  background: rgba(128, 128, 128, 0.14);
}

.f-strong {
  color: var(--htc-text);
  font-weight: 700;
}

.f-sep {
  opacity: 0.4;
}

/* Collapsible Telemetry Peek */
.peek-panel {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--htc-divider);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px 6px;
  text-align: center;
}

.peek-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.peek-lbl {
  font-size: 10px;
  color: var(--htc-muted);
  font-weight: 600;
}

.peek-val {
  font-size: 11.5px;
  color: var(--htc-text);
  font-weight: 700;
}
`;var Pt=0,Rt=5e3,Ot=new Set(["heat","cool","auto","dhw","off","error","unavailable"]);function at(s){return Ot.has(s)?s:"off"}function m(s,e,t){let r=document.createElement(s);return e&&(r.className=e),t!==void 0&&(r.textContent=t),r}var Ae=class extends HTMLElement{root;styleEl;container;liveRegion;uid;_hass;_config;_lastResolved;_lastEntityRefs=new Map;_lastThemeDark;_lastLang;_lastNumFmt;_lastTempUnit;_menuOpen=!1;_confirmMode=null;_confirmTimer=null;_confirmFocused=!1;_errorPopoverOpen=!1;_peekOpen=!1;_lastLiveAnnouncement="";_listenersBound=!1;_onDocPointerDown=e=>{if(!this._menuOpen&&!this._errorPopoverOpen)return;(typeof e.composedPath=="function"?e.composedPath():[]).includes(this.container)||this.closeOverlays(!1)};_onDocKeyDown=e=>{e.key==="Escape"&&(this._menuOpen||this._errorPopoverOpen)&&(e.preventDefault(),this.closeOverlays(!0))};controller;constructor(){super(),this.uid=`htc${++Pt}`,this.root=this.attachShadow({mode:"open"}),this.styleEl=document.createElement("style"),this.styleEl.textContent=ot,this.root.appendChild(this.styleEl),this.container=m("div","card theme-dark bg-soft_fade"),this.root.appendChild(this.container),this.liveRegion=m("div","sr-only"),this.liveRegion.setAttribute("aria-live","polite"),this.liveRegion.setAttribute("aria-atomic","true"),this.root.appendChild(this.liveRegion),this.controller=new Se({onChange:()=>this.render(),onError:()=>this.render(),getHass:()=>this._hass,getDebounceMs:()=>this._config?.debounceMs??700,getTargetSpecForEntity:e=>{if(!this._hass||!this._config)return;let t=this._hass.config?.unit_system?.temperature==="\xB0F"?"\xB0F":"\xB0C",r=e===this._config.dhwClimate;return Ce(this._hass.states[e],{tempUnit:t,isDhw:r,minOverride:r?void 0:this._config.minTempOverride,maxOverride:r?void 0:this._config.maxTempOverride,stepOverride:r?void 0:this._config.stepOverride,minDeadbandConfig:r?void 0:this._config.minDeadband})}})}static getConfigElement(){return document.createElement("heatpump-thermostat-card-editor")}static getStubConfig(e){return{type:"custom:heatpump-thermostat-card",entity:(e?.states?Object.keys(e.states).find(r=>r.startsWith("climate.")):void 0)??"climate.thermostat",profile:"generic",background_style:"soft_fade"}}getCardSize(){return 5}getGridOptions(){return{columns:6,rows:5,min_columns:4,min_rows:4}}setConfig(e){let t=this._config?.entity,r=this._config?.dhwClimate,n=et(e);t&&t!==n.entity&&this.controller.flushEntity(t),r&&r!==n.dhwClimate&&this.controller.flushEntity(r),this._config=n,this._lastEntityRefs.clear(),this.render()}set hass(e){this._hass=e,this._config&&(this.controller.reconcileWithHass(e),this.shouldRenderForHass(e)&&this.render())}get hass(){return this._hass}connectedCallback(){this._listenersBound||(document.addEventListener("pointerdown",this._onDocPointerDown),document.addEventListener("keydown",this._onDocKeyDown),this._listenersBound=!0),this._config&&this._hass&&this.render()}disconnectedCallback(){this._listenersBound&&(document.removeEventListener("pointerdown",this._onDocPointerDown),document.removeEventListener("keydown",this._onDocKeyDown),this._listenersBound=!1),this.clearConfirmTimer(),this.controller.dispose()}shouldRenderForHass(e){if(!this._config)return!1;let t=!1,r=e.themes?.darkMode,n=e.locale?.language,i=e.locale?.number_format,o=e.config?.unit_system?.temperature;(r!==this._lastThemeDark||n!==this._lastLang||i!==this._lastNumFmt||o!==this._lastTempUnit)&&(this._lastThemeDark=r,this._lastLang=n,this._lastNumFmt=i,this._lastTempUnit=o,t=!0);for(let a of this._config.watchedEntities){let d=e.states[a];(!this._lastEntityRefs.has(a)||this._lastEntityRefs.get(a)!==d)&&(this._lastEntityRefs.set(a,d),t=!0)}return t}clearConfirmTimer(){this._confirmTimer!==null&&(clearTimeout(this._confirmTimer),this._confirmTimer=null)}armConfirmTimer(){this.clearConfirmTimer(),this._confirmTimer=setTimeout(()=>{this._confirmTimer=null,!this._confirmFocused&&(this._confirmMode=null,this.render())},Rt)}closeOverlays(e){let t=this._menuOpen;this._menuOpen=!1,this._confirmMode=null,this._confirmFocused=!1,this.clearConfirmTimer(),this._errorPopoverOpen=!1,this.render(),e&&t&&this.container.querySelector(".center-orb")?.focus()}announce(e){e&&e!==this._lastLiveAnnouncement&&(this._lastLiveAnnouncement=e,this.liveRegion.textContent=e)}openMoreInfo(e){this.dispatchEvent(new CustomEvent("hass-more-info",{bubbles:!0,composed:!0,detail:{entityId:e}}))}selectHvacMode(e){if(!(!this._hass||!this._config)){if(this._lastResolved?.roomHvacMode===e){this.closeOverlays(!0);return}if(this._config.confirmModes.has(e)&&this._confirmMode!==e){this._confirmMode=e,this.armConfirmTimer();let t=fe(this._lastResolved?.locale??"en"),r=this.modeLabel(e,t);this.announce(`${t.labels.confirm_prompt} ${r}?`),this.render();return}this._confirmMode=null,this._confirmFocused=!1,this.clearConfirmTimer(),this._menuOpen=!1,this._hass.callService("climate","set_hvac_mode",{entity_id:this._config.entity,hvac_mode:e}).catch(()=>{this.render()}),this.render()}}selectDhwMode(e){if(!this._hass||!this._config?.dhwClimate||!this._lastResolved)return;if((this._lastResolved.dhwEnabled===!1?"off":"heat")===e){this.closeOverlays(!0);return}let r=`dhw_${e}`;if(e==="off"&&this._config.confirmModes.has("off")&&this._confirmMode!==r){this._confirmMode=r,this.armConfirmTimer();let n=fe(this._lastResolved.locale);this.announce(`${n.labels.confirm_prompt} ${n.labels.popup_dhw} ${n.modes.off}?`),this.render();return}this._confirmMode=null,this._confirmFocused=!1,this.clearConfirmTimer(),this._menuOpen=!1,this._hass.callService("climate","set_hvac_mode",{entity_id:this._config.dhwClimate,hvac_mode:e}).catch(()=>this.render()),this.render()}modeLabel(e,t){let r=t.modes;return Object.prototype.hasOwnProperty.call(r,e)?r[e]:e}modeIcon(e,t){let r=t?"#EA580C":"#FB923C",n=t?"#0284C7":"#38BDF8",i=t?"#64748B":"#9CA3AF";switch(e){case"heat":return{icon:"flame",color:r};case"cool":return{icon:"snow",color:n};case"auto":case"heat_cool":return{icon:"auto_split",color:r};case"off":return{icon:"power",color:i};case"dry":return{icon:"dry",color:n};case"fan_only":return{icon:"fan",color:i};default:return{icon:"flame",color:r}}}computeColors(e){let t=!e.isDark,r=fe(e.locale),n=t?"#EA580C":"#FB923C",i=t?"#C2410C":"rgba(251, 146, 60, 0.86)",o=t?"#0284C7":"#38BDF8",a=t?"#0369A1":"rgba(56, 189, 248, 0.86)",d=t?"#7C3AED":"#C084FC",l=t?"#6D28D9":"rgba(216, 180, 254, 0.88)",h=t?"#DC2626":"#F87171",b=t?"#94A3B8":"#6B7280",c=t?"#0F172A":"#E5E7EB",u=t?"#64748B":"#9CA3AF";if(!e.available)return{tempColor:b,statusColor:u,subColor:u,statusIcon:"power",statusText:r.status.unavailable,fadeClass:"fade-none"};if(e.ringMode==="error")return{tempColor:h,statusColor:h,subColor:h,statusIcon:"alert",statusText:r.status.error,fadeClass:"fade-error"};if(e.activeView==="dhw"){if(e.dhwEnabled===!1&&e.actionKind==="off")return{tempColor:b,statusColor:b,subColor:u,statusIcon:"power",statusText:r.status.boiler_off,fadeClass:"fade-none"};let E=e.actionKind==="dhw";return{tempColor:E?d:c,statusColor:E?t?"#6D28D9":d:u,subColor:l,statusIcon:"drop",statusText:E?r.status.dhw:r.labels.boiler.toUpperCase(),fadeClass:E?"fade-dhw":"fade-none"}}if(e.ringMode==="off"){let E=e.offCombination==="space_only";return{tempColor:b,statusColor:b,subColor:E?l:u,statusIcon:"power",statusText:E?r.status.space_off:r.status.off,fadeClass:"fade-none"}}let f=e.defrostActive?"fade-defrost":e.actionKind==="heating"?"fade-heating":e.actionKind==="cooling"?"fade-cooling":e.actionKind==="dhw"?"fade-dhw":"fade-none";if(e.actionKind==="heating")return{tempColor:n,statusColor:t?"#C2410C":n,subColor:i,statusIcon:"flame",statusText:r.status.heating,fadeClass:f};if(e.actionKind==="cooling")return{tempColor:o,statusColor:o,subColor:a,statusIcon:"snow",statusText:r.status.cooling,fadeClass:f};if(e.actionKind==="dhw")return{tempColor:d,statusColor:t?"#6D28D9":d,subColor:l,statusIcon:"drop",statusText:r.status.dhw,fadeClass:f};let p=e.ringMode==="cool"?a:e.ringMode==="auto"?u:i,w=e.ringMode==="cool"?"snow":e.ringMode==="auto"?"auto_split":"flame";return{tempColor:c,statusColor:u,subColor:p,statusIcon:w,statusText:r.status.standby,fadeClass:f}}render(){if(!this._config||!this._hass)return;let t=this.controller.getViewOverride();this.controller.hasActiveInteraction()&&this._lastResolved&&(t=this._lastResolved.activeView);let r=tt(this._hass,this._config,{viewOverride:t});this._lastResolved=r;let n=!r.isDark,i=fe(r.locale),o=this._hass.locale?.number_format,a=this.controller.getEffectiveSetpoints(r.controlledEntityId,r.targetTemp,r.targetLow,r.targetHigh),d=this.controller.getFocusZoom(r.controlledEntityId),l=d!==null,h=l?d:r.currentTemp,b=h!==null?D(h,r.locale,r.activeView==="dhw"&&l?0:1,o):"\u2014",c=this.computeColors(r);this.container.className=["card",r.isDark?"theme-dark":"theme-light",`bg-${this._config.backgroundStyle}`,c.fadeClass].join(" "),this.container.replaceChildren();let u=m("div","card-top"),f=m("div","card-name",r.title),p=m("button","more-btn");p.type="button",p.setAttribute("aria-label",i.aria.more_info),p.appendChild(ie("dots",17,"currentColor")),p.addEventListener("click",()=>{this._config&&this.openMoreInfo(this._config.entity)}),u.append(f,p),this.container.appendChild(u);let w=m("div","dial-stage"),E=rt({uid:this.uid,state:r,effTemp:a.temperature,effLow:a.low,effHigh:a.high,centerDisplay:b,centerColor:c.tempColor,isZoomingTarget:l});this.attachDialPointerHandlers(E,r,a),w.appendChild(E);let R=m("div","sym-top");R.style.color=c.statusColor,R.appendChild(ie(c.statusIcon,12,c.statusColor,{uid:`${this.uid}-st`,isLight:n})),R.appendChild(m("span",void 0,c.statusText)),w.appendChild(R);let M=m("div","sym-bot"),O=m("div","target-line");if(O.style.color=c.subColor,!r.available)O.textContent="";else if(r.ringMode==="error")O.textContent="";else if(r.ringMode==="off")r.activeView==="dhw"?O.textContent=i.labels.dhw_toggle_off:r.offCombination==="space_only"?O.textContent=i.labels.dhw_only_sub:r.dhwEnabled!==null?O.textContent=i.labels.all_off_sub:O.textContent=i.labels.off_sub;else if(r.targetSpec.uiKind==="dual"&&a.low!==null&&a.high!==null){let k=n?"#EA580C":"#FB923C",g=n?"#0284C7":"#38BDF8",L=m("span",void 0,`${D(a.low,r.locale,1,o)}\xB0`);L.style.color=k;let _=m("span",void 0," \u2014 "),H=m("span",void 0,`${D(a.high,r.locale,1,o)}\xB0`);H.style.color=g,O.append(L,_,H)}else{let k=r.targetSpec.uiKind==="single_low"?a.low:r.targetSpec.uiKind==="single_high"?a.high:a.temperature??a.low;if(k!==null){let g=r.activeView==="dhw"&&Number.isInteger(k)?0:1;O.textContent=`${i.labels.target} ${D(k,r.locale,g,o)}\xB0`}}if((O.childNodes.length>0||O.textContent)&&M.appendChild(O),r.subBadges.length>0){let k=m("div","badge-row");for(let g of r.subBadges){let _=g.kind==="error"||g.kind==="warning"||g.kind==="protection"?m("button",`sub-badge kind-${g.kind} is-clickable`):m("span",`sub-badge kind-${g.kind}`);_ instanceof HTMLButtonElement&&(_.type="button",_.setAttribute("aria-expanded",String(this._errorPopoverOpen)),_.addEventListener("click",te=>{te.stopPropagation(),this._menuOpen=!1,this._errorPopoverOpen=!this._errorPopoverOpen,this.render()}));let H=g.kind==="defrost"?"defrost":"alert";_.appendChild(ie(H,11,"currentColor")),_.appendChild(m("span",void 0,g.label)),k.appendChild(_)}M.appendChild(k)}if(r.ringMode==="error"&&r.error?.title&&M.appendChild(m("div","err-desc",r.error.title)),this.controller.getWriteErrorNotice()&&M.appendChild(m("div","write-notice",i.labels.write_failed)),w.appendChild(M),w.appendChild(this.buildAccessibleSliders(r,a,i,o)),this._menuOpen&&r.availableModes.length>0&&w.appendChild(this.buildModePopup(r,i,n)),this._errorPopoverOpen&&r.error&&w.appendChild(this.buildErrorPopover(r,i,o)),w.appendChild(this.buildControlDock(r,i,n)),this.container.appendChild(w),r.footerItems.length>0||r.peekItems.length>0){let k=m("div","card-footer");if(k.addEventListener("click",()=>{r.peekItems.length>0&&(this._peekOpen=!this._peekOpen,this.render())}),r.footerItems.forEach((g,L)=>{if(L>0&&k.appendChild(m("span","f-sep","\xB7")),g.interactive){let _=m("button","footer-btn");_.type="button",_.title=g.interactive==="toggle_room"?i.labels.peek_room_hint:i.labels.peek_boiler_hint,g.label&&_.appendChild(m("span",void 0,g.label)),_.appendChild(m("span","f-strong",g.value)),_.addEventListener("click",H=>{H.stopPropagation(),g.interactive==="toggle_room"?this.controller.setViewOverride("room"):g.interactive==="toggle_boiler"&&this.controller.setViewOverride("dhw")}),k.appendChild(_)}else{let _=m("span","footer-chip");g.label?(_.appendChild(m("span",void 0,g.label)),_.appendChild(m("span","f-strong",g.value))):_.appendChild(m("span",void 0,g.value)),k.appendChild(_)}}),this.container.appendChild(k),this._peekOpen&&r.peekItems.length>0){let g=m("div","peek-panel");for(let L of r.peekItems){let _=m("div","peek-cell");_.appendChild(m("span","peek-lbl",L.label)),_.appendChild(m("span","peek-val",L.value)),g.appendChild(_)}this.container.appendChild(g)}}r.error&&this.announce(`${r.title}: ${i.badges.code_prefix} ${r.error.code} ${r.error.title}`)}buildAccessibleSliders(e,t,r,n){let i=m("div","sr-sliders"),o=e.controlledEntityId;if(!o||!e.targetSpec.writable)return i;let a=(d,l,h,b,c,u)=>{if(!u||h===null)return;let f=m("div");f.setAttribute("role","slider"),f.setAttribute("tabindex","0"),f.setAttribute("aria-label",l),f.setAttribute("aria-valuemin",String(b)),f.setAttribute("aria-valuemax",String(c)),f.setAttribute("aria-valuenow",String(h)),f.setAttribute("aria-valuetext",`${D(h,e.locale,1,n)} ${e.tempUnit}`),f.addEventListener("keydown",p=>{let w=!0;p.key==="ArrowUp"||p.key==="ArrowRight"?this.controller.stepSetpoint(o,e.targetSpec,d,{delta:e.targetSpec.step}):p.key==="ArrowDown"||p.key==="ArrowLeft"?this.controller.stepSetpoint(o,e.targetSpec,d,{delta:-e.targetSpec.step}):p.key==="Home"?this.controller.stepSetpoint(o,e.targetSpec,d,{absolute:b}):p.key==="End"?this.controller.stepSetpoint(o,e.targetSpec,d,{absolute:c}):w=!1,w&&p.preventDefault()}),i.appendChild(f)};return e.targetSpec.uiKind==="dual"?(a("low",r.aria.slider_heat,t.low,e.targetSpec.lowBounds?.[0]??e.targetSpec.min,e.targetSpec.lowBounds?.[1]??e.targetSpec.max,e.targetSpec.canEditLow),a("high",r.aria.slider_cool,t.high,e.targetSpec.highBounds?.[0]??e.targetSpec.min,e.targetSpec.highBounds?.[1]??e.targetSpec.max,e.targetSpec.canEditHigh)):e.targetSpec.uiKind==="single_low"?a("low",r.aria.slider_heat,t.low,e.targetSpec.lowBounds?.[0]??e.targetSpec.min,e.targetSpec.lowBounds?.[1]??e.targetSpec.max,e.targetSpec.canEditLow):e.targetSpec.uiKind==="single_high"?a("high",r.aria.slider_cool,t.high,e.targetSpec.highBounds?.[0]??e.targetSpec.min,e.targetSpec.highBounds?.[1]??e.targetSpec.max,e.targetSpec.canEditHigh):e.targetSpec.uiKind==="single"&&a("temperature",e.activeView==="dhw"?r.aria.slider_boiler:r.aria.slider_temp,t.temperature,e.targetSpec.min,e.targetSpec.max,!0),i}buildControlDock(e,t,r){let n=m("div","ctrl-row"),i=m("div","dock"),o=e.controlledEntityId,a=at(e.ringMode),d=at(e.ringMode==="dhw"?"dhw":e.ringMode),l=m("button",`center-orb orb-${d}`);l.type="button",l.setAttribute("aria-label",t.aria.mode_menu),l.setAttribute("aria-haspopup","menu"),l.setAttribute("aria-expanded",String(this._menuOpen));let h=m("span","orb-inner"),b=e.ringMode==="error"?{icon:"alert",color:r?"#DC2626":"#F87171"}:e.activeView==="dhw"?{icon:"drop",color:r?"#7C3AED":"#C084FC"}:this.modeIcon(e.roomHvacMode,r);if(h.appendChild(ie(b.icon,21,b.color,{uid:`${this.uid}-orb`,isLight:r})),l.appendChild(h),l.addEventListener("click",c=>{c.stopPropagation(),e.availableModes.length!==0&&(this._errorPopoverOpen=!1,this._menuOpen=!this._menuOpen,this._menuOpen||(this._confirmMode=null,this.clearConfirmTimer()),this.render())}),e.targetSpec.uiKind==="dual"){let c=m("div","wing-split wing-left tone-heat"),u=m("button","split-half");u.type="button",u.disabled=!o||!e.targetSpec.canEditLow,u.setAttribute("aria-label",t.aria.decrease_heat),u.appendChild(ie("minus",15,"currentColor")),u.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,"low",{delta:-e.targetSpec.step})});let f=m("div","split-div");f.style.background=r?"rgba(234, 88, 12, 0.25)":"rgba(251, 146, 60, 0.28)";let p=m("button","split-half");p.type="button",p.disabled=!o||!e.targetSpec.canEditLow,p.setAttribute("aria-label",t.aria.increase_heat),p.appendChild(ie("plus",15,"currentColor")),p.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,"low",{delta:e.targetSpec.step})}),c.append(u,f,p);let w=m("div","wing-split wing-right tone-cool"),E=m("button","split-half");E.type="button",E.disabled=!o||!e.targetSpec.canEditHigh,E.setAttribute("aria-label",t.aria.decrease_cool),E.appendChild(ie("minus",15,"currentColor")),E.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,"high",{delta:-e.targetSpec.step})});let R=m("div","split-div");R.style.background=r?"rgba(2, 132, 199, 0.25)":"rgba(56, 189, 248, 0.28)";let M=m("button","split-half");M.type="button",M.disabled=!o||!e.targetSpec.canEditHigh,M.setAttribute("aria-label",t.aria.increase_cool),M.appendChild(ie("plus",15,"currentColor")),M.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,"high",{delta:e.targetSpec.step})}),w.append(E,R,M),i.append(c,l,w)}else{let c=e.targetSpec.uiKind==="single_low"?"low":e.targetSpec.uiKind==="single_high"?"high":"temperature",u=!!(o&&e.targetSpec.writable),f=e.activeView==="dhw"?t.aria.decrease_boiler:c==="low"?t.aria.decrease_heat:c==="high"?t.aria.decrease_cool:t.aria.decrease_temp,p=e.activeView==="dhw"?t.aria.increase_boiler:c==="low"?t.aria.increase_heat:c==="high"?t.aria.increase_cool:t.aria.increase_temp,w=m("button",`wing wing-left tone-${a}`);w.type="button",w.disabled=!u,w.setAttribute("aria-label",f),w.appendChild(ie("minus",17,"currentColor")),w.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,c,{delta:-e.targetSpec.step})});let E=m("button",`wing wing-right tone-${a}`);E.type="button",E.disabled=!u,E.setAttribute("aria-label",p),E.appendChild(ie("plus",17,"currentColor")),E.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,c,{delta:e.targetSpec.step})}),i.append(w,l,E)}return n.appendChild(i),n}buildModePopup(e,t,r){let n=e.dhwSupportsOff&&!!this._config?.dhwClimate,i=m("div",`mode-popup${n?" has-dhw-row":""}`);i.setAttribute("role","menu"),n&&i.appendChild(m("div","pop-section-title",t.labels.popup_space));let o=m("div","pop-row");if(e.availableModes.forEach((a,d)=>{let l=e.roomHvacMode===a,h=this._confirmMode===a,c=m("button",`pop-item${l?a==="heat"?" is-active is-active-heat":a==="cool"?" is-active is-active-cool":a==="auto"||a==="heat_cool"?" is-active is-active-auto":" is-active":""}${h?" is-confirm":""}`);c.type="button",c.setAttribute("role","menuitemradio"),c.setAttribute("aria-checked",String(l));let u=this.modeIcon(a,r);c.appendChild(ie(u.icon,14,u.color,{uid:`${this.uid}-m${d}`,isLight:r}));let f=this.modeLabel(a,t);c.appendChild(m("span",void 0,h?`${t.labels.confirm_prompt} ${f}?`:f)),c.addEventListener("click",p=>{p.stopPropagation(),this.selectHvacMode(a)}),c.addEventListener("focus",()=>{this._confirmMode===a&&(this._confirmFocused=!0)}),c.addEventListener("blur",()=>{this._confirmMode===a&&(this._confirmFocused=!1,this.armConfirmTimer())}),o.appendChild(c)}),i.appendChild(o),n){i.appendChild(m("div","pop-divider")),i.appendChild(m("div","pop-section-title",t.labels.popup_dhw));let a=m("div","pop-row"),d=e.dhwEnabled===!0,l=r?"#7C3AED":"#C084FC",h=r?"#64748B":"#9CA3AF",b=[{mode:"off",label:t.modes.off,icon:"power",color:h,active:!d},{mode:"heat",label:t.modes.heat,icon:"drop",color:l,active:d}];for(let c of b){let u=`dhw_${c.mode}`,f=this._confirmMode===u,p=c.active?c.mode==="heat"?" is-dhw-active":" is-active":"",w=m("button",`pop-item${p}${f?" is-confirm":""}`);w.type="button",w.setAttribute("role","menuitemradio"),w.setAttribute("aria-checked",String(c.active)),w.appendChild(ie(c.icon,14,c.color)),w.appendChild(m("span",void 0,f?`${t.labels.confirm_prompt} ${c.label}?`:c.label)),w.addEventListener("click",E=>{E.stopPropagation(),this.selectDhwMode(c.mode)}),w.addEventListener("focus",()=>{this._confirmMode===u&&(this._confirmFocused=!0)}),w.addEventListener("blur",()=>{this._confirmMode===u&&(this._confirmFocused=!1,this.armConfirmTimer())}),a.appendChild(w)}i.appendChild(a)}return i}buildErrorPopover(e,t,r){let n=m("div","error-popover");n.setAttribute("role","dialog"),n.setAttribute("aria-label",t.labels.error_details);let i=m("div","err-pop-head");i.appendChild(m("div","err-pop-title",`${t.badges.code_prefix} ${e.error.code} \u2014 ${e.error.title}`));let o=m("button","err-pop-close",t.labels.close);o.type="button",o.addEventListener("click",d=>{d.stopPropagation(),this.closeOverlays(!1)}),i.appendChild(o),n.appendChild(i),e.error.cause&&n.appendChild(m("div","err-pop-body",e.error.cause));let a=[];return e.waterPressureBar!==null&&a.push(`${t.labels.pressure}: ${D(e.waterPressureBar,e.locale,2,r)} bar`),e.flowRate!==null&&a.push(`${t.labels.flow}: ${D(e.flowRate,e.locale,1,r)} L/min`),a.length>0&&n.appendChild(m("div","err-pop-meta",a.join(" \xB7 "))),n}attachDialPointerHandlers(e,t,r){let n=t.controlledEntityId;if(!n||!t.targetSpec.writable)return;let i=o=>{let a=e.getBoundingClientRect();return a.width<=0||a.height<=0?null:{x:(o.clientX-a.left)/a.width*320,y:(o.clientY-a.top)/a.height*310}};e.addEventListener("pointerdown",o=>{let d=o.target?.getAttribute?.("data-handle");if(o.pointerType==="touch"&&!d)return;let l=i(o);if(!l)return;let{value:h,radius:b}=$e(l.x,l.y,t.targetSpec.min,t.targetSpec.max);if(!d&&(b<84||b>144))return;let c=d;if(!c)if(t.targetSpec.uiKind==="dual"&&r.low!==null&&r.high!==null){let f=Math.abs(h-r.low),p=Math.abs(h-r.high);f<=p&&t.targetSpec.canEditLow?c="low":t.targetSpec.canEditHigh?c="high":t.targetSpec.canEditLow&&(c="low")}else t.targetSpec.uiKind==="single_low"?c="low":t.targetSpec.uiKind==="single_high"?c="high":t.targetSpec.uiKind==="single"&&(c="temperature");if(!c)return;let u=c==="low"?r.low:c==="high"?r.high:r.temperature;if(u!==null&&this.controller.startDrag(o.pointerId,n,t.targetSpec,c,u)){if(typeof e.setPointerCapture=="function")try{e.setPointerCapture(o.pointerId)}catch{}d||this.controller.updateDrag(o.pointerId,h,t.targetSpec),o.preventDefault()}}),e.addEventListener("pointermove",o=>{let a=this.controller.getDragDraft();if(!a||a.pointerId!==o.pointerId)return;let d=i(o);if(!d)return;let{value:l}=$e(d.x,d.y,a.scaleMin,a.scaleMax);this.controller.updateDrag(o.pointerId,l,t.targetSpec)}),e.addEventListener("pointerup",o=>{let a=this.controller.getDragDraft();if(!(!a||a.pointerId!==o.pointerId)){if(typeof e.releasePointerCapture=="function")try{e.releasePointerCapture(o.pointerId)}catch{}this.controller.endDrag(o.pointerId)}}),e.addEventListener("pointercancel",o=>{let a=this.controller.getDragDraft();!a||a.pointerId!==o.pointerId||this.controller.cancelDrag(o.pointerId)})}};var Fe="heatpump-thermostat-card",st="heatpump-thermostat-card-editor";customElements.get(Fe)||customElements.define(Fe,Ae);customElements.get(st)||customElements.define(st,xe);window.customCards=window.customCards??[];window.customCards.some(s=>s.type===Fe)||window.customCards.push({type:Fe,name:"Heatpump Thermostat Card",description:"Nest-inspired segmented precision thermostat card for heat pumps with DHW, frosted Defrost, Auto dual-range, and Daikin P1P2 error decoding.",preview:!0});var Bt="0.1.0";console.info(`%c HEATPUMP-THERMOSTAT-CARD %c v${Bt} `,"color:#fff;background:#EA580C;font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px","color:#F3F4F6;background:#1C1D21;font-weight:600;padding:2px 6px;border-radius:0 4px 4px 0");export{Ae as HeatpumpThermostatCard,xe as HeatpumpThermostatCardEditor,Oe as decodeP1P2Error,Te as lookupDaikinError,qe as mapSeverityByte,De as parseP1P2Byte,Be as parsePreDecodedError};
