/* heatpump-thermostat-card v0.1.0 | MIT License */
var lt=[{name:"entity",required:!0,selector:{entity:{domain:"climate"}}},{name:"name",selector:{text:{}}},{name:"profile",selector:{select:{mode:"dropdown",options:[{value:"generic",label:"Generic Heat Pump"},{value:"daikin_p1p2",label:"Daikin Altherma (P1P2MQTT)"}]}}},{name:"background_style",selector:{select:{mode:"dropdown",options:[{value:"soft_fade",label:"Soft Fade (Default)"},{value:"neutral",label:"Neutral Flat"}]}}},{name:"language",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Auto (Home Assistant)"},{value:"nl",label:"Nederlands"},{value:"en",label:"English"},{value:"de",label:"Deutsch"},{value:"fr",label:"Fran\xE7ais"}]}}},{name:"dhw_control",selector:{select:{mode:"dropdown",options:[{value:"toggle",label:"Boiler + Footer Room Toggle (Default)"},{value:"boiler",label:"Boiler Only"},{value:"room",label:"Room Only"}]}}},{name:"action_entity",selector:{entity:{domain:["select","sensor"]}}},{name:"defrost_entity",selector:{entity:{domain:["binary_sensor","sensor"]}}},{name:"buh_entity",selector:{entity:{domain:["binary_sensor","sensor"]}}},{name:"dhw_climate",selector:{entity:{domain:"climate"}}},{name:"dhw_temp_entity",selector:{entity:{domain:"sensor"}}},{name:"outside_temp_entity",selector:{entity:{domain:"sensor"}}},{name:"power_entity",selector:{entity:{domain:"sensor"}}},{name:"flow_entity",selector:{entity:{domain:"sensor"}}},{name:"water_pressure_entity",selector:{entity:{domain:"sensor"}}},{name:"error_code1_entity",selector:{entity:{domain:"sensor"}}},{name:"error_code2_entity",selector:{entity:{domain:"sensor"}}},{name:"error_subcode_entity",selector:{entity:{domain:"sensor"}}},{name:"error_entity",selector:{entity:{domain:"sensor"}}},{name:"leaving_water_entity",selector:{entity:{domain:"sensor"}}},{name:"return_water_entity",selector:{entity:{domain:"sensor"}}},{name:"compressor_entity",selector:{entity:{domain:"sensor"}}}],Se=new Map([["entity","Climate Entity"],["name","Card Name"],["profile","Profile"],["background_style","Background Style"],["language","Language"],["dhw_control","DHW Control Mode"],["action_entity","Operating Action Entity (Optional)"],["defrost_entity","Defrost Entity (Optional)"],["buh_entity","Backup Heater (BUH) Entity (Optional)"],["dhw_climate","DHW Boiler Climate Entity (Optional)"],["dhw_temp_entity","DHW Boiler Temperature Sensor (Optional)"],["outside_temp_entity","Outside Temperature Sensor (Optional)"],["power_entity","Power Consumption Sensor (Optional)"],["flow_entity","Water Flow Sensor (Optional)"],["water_pressure_entity","Water Pressure Sensor (Optional)"],["error_code1_entity","Daikin ErrorCode1 Entity (Optional)"],["error_code2_entity","Daikin ErrorCode2 Entity (Optional)"],["error_subcode_entity","Daikin ErrorSubCode Entity (Optional)"],["error_entity","Pre-decoded Error Code Entity (Optional)"],["leaving_water_entity","Leaving Water Temp (R2T) (Optional)"],["return_water_entity","Return Water Temp (R4T) (Optional)"],["compressor_entity","Compressor Sensor (Optional)"]]),dt=`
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
`,ve=class extends HTMLElement{root;hostDiv;_config={entity:""};_hass;_haForm;constructor(){super(),this.root=this.attachShadow({mode:"open"});let e=document.createElement("style");e.textContent=dt,this.root.appendChild(e),this.hostDiv=document.createElement("div"),this.root.appendChild(this.hostDiv)}setConfig(e){this._config=structuredClone(e),this.render()}set hass(e){this._hass=e,this._haForm&&(this._haForm.hass=e)}connectedCallback(){this.render(),customElements.get("ha-form")||customElements.whenDefined("ha-form").then(()=>{this.isConnected&&this.render()})}emitChange(e){let t={...structuredClone(this._config),...e};for(let[r,n]of Object.entries(e))(n===""||n===void 0)&&delete t[r];this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}render(){if(customElements.get("ha-form")){if(!this._haForm){let n=document.createElement("ha-form");n.schema=lt,n.computeLabel=i=>Se.get(i.name)??i.name,n.addEventListener("value-changed",i=>{let o=i.detail;o?.value&&this.emitChange(o.value)}),this._haForm=n,this.hostDiv.replaceChildren(n)}this._haForm.hass=this._hass,this._haForm.data={profile:"generic",background_style:"soft_fade",language:"auto",dhw_control:"toggle",...this._config};return}this._haForm=void 0;let e=document.createElement("div");e.className="fallback-form";let t=(n,i)=>{let o=document.createElement("div");o.className="field";let s=document.createElement("label");s.textContent=Se.get(n)??n;let d=document.createElement("input");d.type="text",d.name=n,d.value=i,d.addEventListener("change",()=>this.emitChange({[n]:d.value.trim()})),o.append(s,d),e.appendChild(o)},r=(n,i,o)=>{let s=document.createElement("div");s.className="field";let d=document.createElement("label");d.textContent=Se.get(n)??n;let l=document.createElement("select");l.name=n;for(let[p,b]of o){let c=document.createElement("option");c.value=p,c.textContent=b,p===i&&(c.selected=!0),l.appendChild(c)}l.addEventListener("change",()=>this.emitChange({[n]:l.value})),s.append(d,l),e.appendChild(s)};t("entity",String(this._config.entity??"")),t("name",String(this._config.name??"")),r("profile",String(this._config.profile??"generic"),[["generic","Generic Heat Pump"],["daikin_p1p2","Daikin Altherma (P1P2MQTT)"]]),r("background_style",String(this._config.background_style??"soft_fade"),[["soft_fade","Soft Fade"],["neutral","Neutral Flat"]]),r("language",String(this._config.language??"auto"),[["auto","Auto"],["nl","Nederlands"],["en","English"],["de","Deutsch"],["fr","Fran\xE7ais"]]),this.hostDiv.replaceChildren(e)}};var Be={status:{heating:"VERWARMEN",cooling:"KOELEN",dhw:"HEET WATER",standby:"STAND-BY",off:"UIT",error:"STORING [E]",warning:"WAARSCHUWING [W]",protection:"BEVEILIGING [P]",unavailable:"NIET BESCHIKBAAR"},modes:{off:"Uit",heat:"Verwarmen",cool:"Koelen",auto:"Auto",heat_cool:"Auto",dry:"Ontvochtigen",fan_only:"Ventileren"},badges:{defrost:"DEFROST",buh:"BUH",low_pressure:"LAGE DRUK",code_prefix:"CODE"},labels:{target:"Doel",off_sub:"Warmtepomp uit",outside:"Buiten",boiler:"Boiler",room:"Kamer",flow:"Flow",pressure:"Druk",lwt:"Aanvoer",rwt:"Retour",delta_t:"\u0394T",compressor:"Compressor",power:"Vermogen",confirm_prompt:"Bevestig",write_failed:"Instellen mislukt",close:"Sluiten",error_details:"Storingdetails",cause:"Oorzaak",peek_boiler_hint:"Tik voor boiler",peek_room_hint:"Tik voor kamer"},aria:{more_info:"Meer informatie",mode_menu:"Modus kiezen",decrease_temp:"Temperatuur lager",increase_temp:"Temperatuur hoger",decrease_heat:"Verwarm-doel lager",increase_heat:"Verwarm-doel hoger",decrease_cool:"Koel-doel lager",increase_cool:"Koel-doel hoger",decrease_boiler:"Boiler-doel lager",increase_boiler:"Boiler-doel hoger",slider_temp:"Doeltemperatuur",slider_heat:"Verwarm-doeltemperatuur",slider_cool:"Koel-doeltemperatuur",slider_boiler:"Boiler-doeltemperatuur"}};var Ae={status:{heating:"HEATING",cooling:"COOLING",dhw:"HOT WATER",standby:"STANDBY",off:"OFF",error:"FAULT [E]",warning:"WARNING [W]",protection:"PROTECTION [P]",unavailable:"UNAVAILABLE"},modes:{off:"Off",heat:"Heat",cool:"Cool",auto:"Auto",heat_cool:"Auto",dry:"Dry",fan_only:"Fan"},badges:{defrost:"DEFROST",buh:"BUH",low_pressure:"LOW PRESSURE",code_prefix:"CODE"},labels:{target:"Target",off_sub:"Heat pump off",outside:"Outside",boiler:"Boiler",room:"Room",flow:"Flow",pressure:"Pressure",lwt:"Leaving",rwt:"Return",delta_t:"\u0394T",compressor:"Compressor",power:"Power",confirm_prompt:"Confirm",write_failed:"Update failed",close:"Close",error_details:"Fault details",cause:"Cause",peek_boiler_hint:"Tap for boiler",peek_room_hint:"Tap for room"},aria:{more_info:"More info",mode_menu:"Select mode",decrease_temp:"Decrease temperature",increase_temp:"Increase temperature",decrease_heat:"Decrease heating target",increase_heat:"Increase heating target",decrease_cool:"Decrease cooling target",increase_cool:"Increase cooling target",decrease_boiler:"Decrease boiler target",increase_boiler:"Increase boiler target",slider_temp:"Target temperature",slider_heat:"Heating target temperature",slider_cool:"Cooling target temperature",slider_boiler:"Boiler target temperature"}};var Oe={status:{heating:"HEIZEN",cooling:"K\xDCHLEN",dhw:"WARMWASSER",standby:"STAND-BY",off:"AUS",error:"ST\xD6RUNG [E]",warning:"WARNUNG [W]",protection:"SCHUTZ [P]",unavailable:"NICHT VERF\xDCGBAR"},modes:{off:"Aus",heat:"Heizen",cool:"K\xFChlen",auto:"Auto",heat_cool:"Auto",dry:"Entfeuchten",fan_only:"L\xFCften"},badges:{defrost:"ABTAUEN",buh:"HEIZSTAB",low_pressure:"DRUCK NIEDRIG",code_prefix:"CODE"},labels:{target:"Soll",off_sub:"W\xE4rmepumpe aus",outside:"Au\xDFen",boiler:"Speicher",room:"Raum",flow:"Durchfluss",pressure:"Druck",lwt:"Vorlauf",rwt:"R\xFCcklauf",delta_t:"\u0394T",compressor:"Verdichter",power:"Leistung",confirm_prompt:"Best\xE4tigen",write_failed:"\xC4nderung fehlgeschlagen",close:"Schlie\xDFen",error_details:"St\xF6rungsdetails",cause:"Ursache",peek_boiler_hint:"Tippen f\xFCr Speicher",peek_room_hint:"Tippen f\xFCr Raum"},aria:{more_info:"Mehr Infos",mode_menu:"Modus w\xE4hlen",decrease_temp:"Temperatur senken",increase_temp:"Temperatur erh\xF6hen",decrease_heat:"Heizziel senken",increase_heat:"Heizziel erh\xF6hen",decrease_cool:"K\xFChlziel senken",increase_cool:"K\xFChlziel erh\xF6hen",decrease_boiler:"Speicherziel senken",increase_boiler:"Speicherziel erh\xF6hen",slider_temp:"Zieltemperatur",slider_heat:"Heiz-Zieltemperatur",slider_cool:"K\xFChl-Zieltemperatur",slider_boiler:"Speicher-Zieltemperatur"}};var Ne={status:{heating:"CHAUFFAGE",cooling:"REFROIDISSEMENT",dhw:"EAU CHAUDE",standby:"VEILLE",off:"ARR\xCAT",error:"D\xC9FAUT [E]",warning:"ALERTE [W]",protection:"PROTECTION [P]",unavailable:"INDISPONIBLE"},modes:{off:"Arr\xEAt",heat:"Chauffer",cool:"Refroidir",auto:"Auto",heat_cool:"Auto",dry:"D\xE9shumidifier",fan_only:"Ventiler"},badges:{defrost:"D\xC9GIVRAGE",buh:"APPOINT",low_pressure:"PRESSION BASSE",code_prefix:"CODE"},labels:{target:"Cible",off_sub:"Pompe \xE0 chaleur arr\xEAt\xE9e",outside:"Ext.",boiler:"Ballon",room:"Pi\xE8ce",flow:"D\xE9bit",pressure:"Pression",lwt:"D\xE9part",rwt:"Retour",delta_t:"\u0394T",compressor:"Compresseur",power:"Puissance",confirm_prompt:"Confirmer",write_failed:"\xC9chec mise \xE0 jour",close:"Fermer",error_details:"D\xE9tails du d\xE9faut",cause:"Cause",peek_boiler_hint:"Toucher pour ballon",peek_room_hint:"Toucher pour pi\xE8ce"},aria:{more_info:"Plus d'infos",mode_menu:"Choisir le mode",decrease_temp:"Baisser la temp\xE9rature",increase_temp:"Monter la temp\xE9rature",decrease_heat:"Baisser la consigne chauffage",increase_heat:"Monter la consigne chauffage",decrease_cool:"Baisser la consigne froid",increase_cool:"Monter la consigne froid",decrease_boiler:"Baisser la consigne ballon",increase_boiler:"Monter la consigne ballon",slider_temp:"Temp\xE9rature cible",slider_heat:"Consigne chauffage",slider_cool:"Consigne refroidissement",slider_boiler:"Consigne ballon ECS"}};var Fe=new Map([["nl",Be],["en",Ae],["de",Oe],["fr",Ne]]),ft=new Map([["nl","nl-NL"],["en","en-US"],["de","de-DE"],["fr","fr-FR"]]);function We(a,e){if(a&&a!=="auto"&&Fe.has(a))return a;let t=(e??"").toLowerCase().split(/[-_]/)[0];return Fe.has(t)?t:"en"}function ge(a){return Fe.get(a)??Ae}function x(a,e,t=1,r){let n=ft.get(e)??"en-US";return r==="comma_decimal"||r==="space_comma"?n="nl-NL":r==="decimal_comma"&&(n="en-US"),new Intl.NumberFormat(n,{minimumFractionDigits:t,maximumFractionDigits:t,useGrouping:!1}).format(a)}var ze={_unknown:{title:"Onbekende storing",cause:"Raadpleeg het Daikin binnenpaneel (MMI) of de installateurshandleiding voor deze code."},"7H-*":{title:"Debietstoring",cause:"Onvoldoende waterdoorstroming. Controleer waterdruk, ontluchting, vuilfilter en circulatiepomp."},"7H-01":{title:"Algemene debietstoring",cause:"Flowschakelaar sluit niet; controleer vuilfilter, lucht in leidingen en circulatiepomp."},"7H-04":{title:"Debietstoring tijdens SWW",cause:"Onvoldoende waterdoorstroming tijdens warmwaterbereiding. Controleer driewegklep en druk."},"7H-05":{title:"Debietstoring tijdens CV",cause:"Onvoldoende waterdoorstroming tijdens ruimteverwarming. Controleer afsluiters, druk en filter."},"7H-06":{title:"Debietstoring tijdens koelen/defrost",cause:"Onvoldoende waterdoorstroming tijdens koelen of ontdooien. Controleer druk en circulatie."},"7H-08":{title:"Debietstoring / Pomp afwijking",cause:"Circulatiepomp meldt afwijking of gebrek aan feedback tijdens werking. Controleer pomp, voeding en waterdruk."},"U0-00":{title:"Koudemiddel tekort",cause:"Onvoldoende koudemiddel of lekkage in het circuit. Neem contact op met een F-gassen monteur."},"U2-*":{title:"Voedingsspanning afwijking",cause:"Netspanning te laag/hoog of faseprobleem op de buitenunit of printplaat."},"U2-00":{title:"Voedingsspanning afwijking",cause:"Netspanningsdip of afwijking op de hoofdvoeding van de inverter."},"U2-01":{title:"Voedingsspanning te laag/onbalans",cause:"Spanningsval of fase-onbalans op de elektrische aansluiting."},"U4-00":{title:"Communicatiestoring binnen/buiten",cause:"Geen datacommunicatie tussen binnendeel en buitendeel. Controleer bekabeling en zekeringen."},"U5-00":{title:"Communicatie bedieningspaneel",cause:"Verbinding tussen kamerthermostaat / MMI en binnendeel onderbroken."},"80-01":{title:"Sensor inkomend water storing",cause:"Temperatuursensor retourwater (buitendeel) defect of los."},"81-00":{title:"Sensor uittredend water storing",cause:"Aanvoerwatersensor (R2T) afwijkend of onderbroken."},"89-*":{title:"Warmtewisselaar vorstbeveiliging",cause:"Vorstbeveiliging geactiveerd tijdens defrost, SWW of verwarmen. Controleer waterdebiet."},"89-01":{title:"Vorstbeveiliging tijdens defrost",cause:"Watertemperatuur te ver gezakt tijdens ontdooien. Controleer waterflow en systeemvolume."},"89-02":{title:"Vorstbeveiliging tijdens SWW",cause:"Bevriezingsrisico wisselaar tijdens warmwaterbedrijf."},"89-03":{title:"Vorstbeveiliging tijdens CV",cause:"Bevriezingsrisico wisselaar tijdens ruimteverwarming."},"8F-00":{title:"Watertemperatuur SWW te hoog",cause:"Uittredende watertemperatuur tijdens warmwaterbereiding te hoog."},"A5-00":{title:"Hogedruk / vorstbeveiliging buitenunit",cause:"Buitenunit hogedrukpiek of vorstbeveiliging aangesproken."},"AH-00":{title:"Desinfectiecyclus mislukt",cause:"Legionella-/desinfectiecyclus van het boilervat niet volledig afgerond."},"AJ-03":{title:"SWW opwarmtijd overschreden",cause:"Boilervat bereikte doeltemperatuur niet binnen maximale tijd. Controleer warmteafname of BUH."},"C0-00":{title:"Flowsensor storing",cause:"Hardwarestoring of kortsluiting in de flowsensor."},"C4-00":{title:"Wisselaarsensor (R3T) storing",cause:"Temperatuursensor warmtewisselaar defect of los."},"C5-00":{title:"Wisselaarsensor storing",cause:"Temperatuursensor koudemiddel/wisselaar buiten bereik."},"E1-00":{title:"Printplaat buitenunit defect",cause:"Interne fout op de inverter-printplaat van het buitendeel."},"E3-00":{title:"Hogedrukschakelaar aangesproken",cause:"Hogedrukbeveiliging geactiveerd; controleer doorstroming en ontluchting."},"E5-00":{title:"Compressor oververhitting / blokkade",cause:"Invertercompressor oververhit of geblokkeerd."},"E6-00":{title:"Compressor opstartstoring",cause:"Compressor start niet normaal op; controleer voeding en inverter."},"E7-00":{title:"Buitenunit ventilator storing",cause:"Ventilatormotor buitendeel geblokkeerd (ijs/obstakel) of defect."},"FA-00":{title:"Hogedrukschakelaar actief",cause:"Abnormaal hoge persdruk gedetecteerd in het koudemiddelcircuit."},"HC-00":{title:"Boilertemperatuursensor storing",cause:"Boilersensor (R5T) defect, los of buiten meetbereik."},"HJ-10":{title:"Waterdruksensor storing",cause:"Druksensor cv-circuit defect of verkeerde meetwaarde."}};var Le={_unknown:{title:"Unknown fault",cause:"Check the Daikin indoor MMI controller or service manual for this error code."},"7H-*":{title:"Water flow error",cause:"Insufficient water circulation. Check system pressure, air vents, strainer filter, and pump."},"7H-01":{title:"General flow error",cause:"Flow switch did not close; inspect strainer filter, trapped air, and circulation pump."},"7H-04":{title:"Flow error during DHW",cause:"Insufficient water flow during domestic hot water heating. Check 3-way valve and pressure."},"7H-05":{title:"Flow error during heating",cause:"Insufficient water flow during space heating. Check zone valves, pressure, and filter."},"7H-06":{title:"Flow error during cooling/defrost",cause:"Insufficient water flow during cooling or defrost cycle. Check pressure and circulation."},"7H-08":{title:"Flow error / Pump abnormality",cause:"Circulation pump feedback abnormality during operation. Inspect pump, wiring, and water pressure."},"U0-00":{title:"Refrigerant shortage",cause:"Low refrigerant charge or circuit leak. Contact a certified HVAC technician."},"U2-*":{title:"Power supply abnormality",cause:"Mains voltage drop, surge, or phase imbalance on the outdoor unit or inverter PCB."},"U2-00":{title:"Power supply abnormality",cause:"Main power supply voltage drop or inverter PCB voltage fault."},"U2-01":{title:"Supply undervoltage / imbalance",cause:"Mains undervoltage or phase imbalance detected."},"U4-00":{title:"Indoor/outdoor communication error",cause:"Transmission lost between indoor hydrobox and outdoor unit. Check cabling and breakers."},"U5-00":{title:"User interface communication error",cause:"Communication lost between room controller / MMI and indoor unit."},"80-01":{title:"Entering water sensor fault",cause:"Outdoor unit return water thermistor abnormality."},"81-00":{title:"Leaving water sensor fault",cause:"Leaving water thermistor (R2T) abnormality or open circuit."},"89-*":{title:"Heat exchanger freeze protection",cause:"Freeze-up protection triggered during defrost, DHW, or heating. Verify water flow."},"89-01":{title:"Freeze protection during defrost",cause:"Water temperature dropped too low during defrost. Check flow rate and buffer volume."},"89-02":{title:"Freeze protection during DHW",cause:"Heat exchanger freeze protection triggered during hot water operation."},"89-03":{title:"Freeze protection during heating",cause:"Heat exchanger freeze protection triggered during space heating."},"8F-00":{title:"DHW outlet temperature too high",cause:"Abnormal increase in leaving water temperature during DHW operation."},"A5-00":{title:"High pressure / freeze protection",cause:"Outdoor unit high-pressure peak cut or freeze protection activated."},"AH-00":{title:"Disinfection cycle failed",cause:"DHW tank disinfection function did not complete successfully."},"AJ-03":{title:"DHW heat-up time exceeded",cause:"DHW tank took too long to reach target temperature. Check draw-off or backup heater."},"C0-00":{title:"Flow sensor malfunction",cause:"Flow sensor hardware fault or wiring short."},"C4-00":{title:"Heat exchanger sensor (R3T) fault",cause:"Heat exchanger thermistor fault or disconnected lead."},"C5-00":{title:"Heat exchanger thermistor fault",cause:"Refrigerant/exchanger temperature sensor out of range."},"E1-00":{title:"Outdoor PCB defect",cause:"Internal malfunction on outdoor unit inverter PCB."},"E3-00":{title:"High pressure switch activated",cause:"High-pressure protection tripped; verify water circulation and air bleed."},"E5-00":{title:"Compressor overheat / lock",cause:"Inverter compressor motor overheated or locked."},"E6-00":{title:"Compressor startup fault",cause:"Compressor failed to start normally; inspect power supply and inverter."},"E7-00":{title:"Outdoor fan motor fault",cause:"Outdoor unit fan motor blocked (ice/debris) or defective."},"FA-00":{title:"High pressure switch tripped",cause:"Abnormally high discharge pressure detected in refrigerant circuit."},"HC-00":{title:"DHW tank sensor fault",cause:"Tank temperature sensor (R5T) malfunction or disconnected."},"HJ-10":{title:"Water pressure sensor fault",cause:"Hydraulic water pressure sensor abnormality."}};var $e={_unknown:{title:"Unbekannte St\xF6rung",cause:"Pr\xFCfen Sie das Daikin Innenger\xE4t (MMI) oder das Servicehandbuch f\xFCr diesen Fehlercode."},"7H-*":{title:"Durchflussst\xF6rung",cause:"Unzureichender Wasserdurchfluss. Wasserdruck, Entl\xFCftung, Schmutzfilter und Pumpe pr\xFCfen."},"7H-01":{title:"Allgemeine Durchflussst\xF6rung",cause:"Str\xF6mungsschalter schlie\xDFt nicht; Schmutzfilter, Luft im System und Umw\xE4lzpumpe pr\xFCfen."},"7H-04":{title:"Durchflussst\xF6rung bei Warmwasser",cause:"Geringer Wasserdurchfluss bei Warmwasserbereitung. 3-Wege-Ventil und Druck pr\xFCfen."},"7H-05":{title:"Durchflussst\xF6rung beim Heizen",cause:"Geringer Wasserdurchfluss im Heizbetrieb. Ventile, Druck und Filter pr\xFCfen."},"7H-06":{title:"Durchflussst\xF6rung K\xFChlen/Abtauen",cause:"Geringer Wasserdurchfluss beim K\xFChlen oder Abtauen."},"7H-08":{title:"Durchflussst\xF6rung / Pumpenfehler",cause:"Abweichung der Umw\xE4lzpumpe im Betrieb. Pumpe, Stromversorgung und Wasserdruck pr\xFCfen."},"U0-00":{title:"K\xE4ltemittelmangel",cause:"Zu wenig K\xE4ltemittel oder Leckage im K\xE4ltekreis. Fachbetrieb kontaktieren."},"U2-*":{title:"Spannungsversorgungsfehler",cause:"Netzspannungsabfall oder Phasenfehler am Au\xDFenger\xE4t / Inverter."},"U2-00":{title:"Spannungsversorgungsfehler",cause:"Spannungseinbruch der Hauptstromversorgung oder Inverterplatine."},"U2-01":{title:"Unterspannung / Phasenfehler",cause:"Unterspannung oder Phasenunsymmetrie erkannt."},"U4-00":{title:"Kommunikationsfehler Innen/Au\xDFen",cause:"Datenverbindung zwischen Innen- und Au\xDFenger\xE4t unterbrochen."},"U5-00":{title:"Kommunikation Bedienteil",cause:"Verbindung zwischen Raumregler / MMI und Innenger\xE4t gest\xF6rt."},"80-01":{title:"R\xFCcklauff\xFChler gest\xF6rt",cause:"Temperaturf\xFChler Wassereintritt am Au\xDFenger\xE4t fehlerhaft."},"81-00":{title:"Vorlauff\xFChler (R2T) gest\xF6rt",cause:"Temperaturf\xFChler Wasseraustritt (R2T) fehlerhaft oder unterbrochen."},"89-*":{title:"Frostschutz W\xE4rmetauscher",cause:"Frostschutz w\xE4hrend Abtauen, Warmwasser oder Heizen ausgel\xF6st."},"89-01":{title:"Frostschutz beim Abtauen",cause:"Wassertemperatur beim Abtauen zu stark abgesunken."},"89-02":{title:"Frostschutz bei Warmwasser",cause:"Frostschutz am W\xE4rmetauscher w\xE4hrend Warmwasserbetrieb."},"89-03":{title:"Frostschutz beim Heizen",cause:"Frostschutz am W\xE4rmetauscher w\xE4hrend Heizbetrieb."},"8F-00":{title:"Warmwasser-Vorlauf zu hoch",cause:"Ungew\xF6hnlich hohe Austrittstemperatur im Warmwasserbetrieb."},"A5-00":{title:"Hochdruck- / Frostschutz Au\xDFenger\xE4t",cause:"Hochdruckspitze oder Frostschutz am Au\xDFenger\xE4t ausgel\xF6st."},"AH-00":{title:"Desinfektionszyklus fehlgeschlagen",cause:"Legionellenschutz des Warmwasserspeichers nicht abgeschlossen."},"AJ-03":{title:"Warmwasser-Aufheizzeit \xFCberschritten",cause:"Speicher erreichte Solltemperatur nicht rechtzeitig."},"C0-00":{title:"Durchflusssensor defekt",cause:"Hardwarefehler oder Kurzschluss am Durchflusssensor."},"C4-00":{title:"W\xE4rmetauscherf\xFChler (R3T) defekt",cause:"Temperaturf\xFChler am W\xE4rmetauscher gest\xF6rt."},"C5-00":{title:"W\xE4rmetauscherf\xFChler gest\xF6rt",cause:"K\xE4ltemittel-/W\xE4rmetauscherf\xFChler au\xDFerhalb des Bereichs."},"E1-00":{title:"Platine Au\xDFenger\xE4t defekt",cause:"Interner Fehler der Inverterplatine im Au\xDFenger\xE4t."},"E3-00":{title:"Hochdruckschalter ausgel\xF6st",cause:"Hochdruckschutz aktiv; Durchfluss und Entl\xFCftung pr\xFCfen."},"E5-00":{title:"Verdichter \xFCberhitzt / blockiert",cause:"Inverter-Verdichter \xFCberhitzt oder blockiert."},"E6-00":{title:"Verdichter-Anlaufst\xF6rung",cause:"Verdichter startet nicht ordnungsgem\xE4\xDF."},"E7-00":{title:"Ventilator Au\xDFenger\xE4t gest\xF6rt",cause:"L\xFCftermotor blockiert (Eis/Fremdk\xF6rper) oder defekt."},"FA-00":{title:"Hochdruckschalter aktiv",cause:"Ungew\xF6hnlich hoher Druck im K\xE4ltekreis erkannt."},"HC-00":{title:"Speicherf\xFChler (R5T) gest\xF6rt",cause:"Warmwasserspeicher-Temperaturf\xFChler defekt oder getrennt."},"HJ-10":{title:"Wasserdrucksensor gest\xF6rt",cause:"Abweichung am hydraulischen Wasserdrucksensor."}};var Ve={_unknown:{title:"Erreur inconnue",cause:"Consultez le panneau int\xE9rieur Daikin (MMI) ou le manuel technique pour ce code."},"7H-*":{title:"D\xE9faut de d\xE9bit d'eau",cause:"Circulation d'eau insuffisante. V\xE9rifiez la pression, la purge, le filtre et le circulateur."},"7H-01":{title:"D\xE9faut g\xE9n\xE9ral de d\xE9bit",cause:"Le contr\xF4leur de d\xE9bit ne ferme pas ; v\xE9rifiez filtre, air et pompe."},"7H-04":{title:"D\xE9faut de d\xE9bit en mode ECS",cause:"D\xE9bit insuffisant pendant la production d'eau chaude. V\xE9rifiez la vanne 3 voies."},"7H-05":{title:"D\xE9faut de d\xE9bit en chauffage",cause:"D\xE9bit insuffisant en mode chauffage. V\xE9rifiez vannes, pression et filtre."},"7H-06":{title:"D\xE9faut de d\xE9bit refroidissement/d\xE9givrage",cause:"D\xE9bit insuffisant pendant le refroidissement ou le d\xE9givrage."},"7H-08":{title:"D\xE9faut de d\xE9bit / Anomalie pompe",cause:"Anomalie du circulateur en fonctionnement. V\xE9rifiez pompe, alimentation et pression."},"U0-00":{title:"Manque de fluide frigorig\xE8ne",cause:"Charge insuffisante ou fuite de r\xE9frig\xE9rant. Contactez un technicien qualifi\xE9."},"U2-*":{title:"Anomalie d'alimentation \xE9lectrique",cause:"Chute de tension ou d\xE9s\xE9quilibre de phase sur l'unit\xE9 ext\xE9rieure."},"U2-00":{title:"Anomalie d'alimentation",cause:"Baisse de tension secteur ou d\xE9faut carte inverter."},"U2-01":{title:"Sous-tension / d\xE9s\xE9quilibre",cause:"Sous-tension ou d\xE9s\xE9quilibre de phase d\xE9tect\xE9."},"U4-00":{title:"Erreur de communication int./ext.",cause:"Perte de transmission entre l'unit\xE9 int\xE9rieure et ext\xE9rieure."},"U5-00":{title:"Erreur communication thermostat",cause:"Perte de communication avec l'interface utilisateur / MMI."},"80-01":{title:"D\xE9faut sonde eau entrante",cause:"Thermistance d'eau retour d\xE9fectueuse sur l'unit\xE9 ext\xE9rieure."},"81-00":{title:"D\xE9faut sonde eau sortante (R2T)",cause:"Thermistance d\xE9part d'eau (R2T) d\xE9fectueuse ou coup\xE9e."},"89-*":{title:"Protection antigel \xE9changeur",cause:"Protection antigel d\xE9clench\xE9e. V\xE9rifiez le d\xE9bit d'eau."},"89-01":{title:"Antigel pendant d\xE9givrage",cause:"Temp\xE9rature d'eau trop basse pendant le d\xE9givrage."},"89-02":{title:"Antigel pendant ECS",cause:"Protection antigel activ\xE9e en production d'eau chaude."},"89-03":{title:"Antigel pendant chauffage",cause:"Protection antigel activ\xE9e en mode chauffage."},"8F-00":{title:"Temp\xE9rature ECS trop \xE9lev\xE9e",cause:"\xC9l\xE9vation anormale de la temp\xE9rature d'eau en mode ECS."},"A5-00":{title:"Haute pression / antigel ext\xE9rieur",cause:"Coupure haute pression ou protection antigel sur l'unit\xE9 ext\xE9rieure."},"AH-00":{title:"\xC9chec cycle d\xE9sinfection",cause:"Le cycle anti-l\xE9gionellose du ballon ECS ne s'est pas termin\xE9."},"AJ-03":{title:"Temps de chauffe ECS d\xE9pass\xE9",cause:"Le ballon n'a pas atteint la consigne dans le temps imparti."},"C0-00":{title:"D\xE9faut capteur de d\xE9bit",cause:"D\xE9faillance mat\xE9rielle ou court-circuit du d\xE9bitm\xE8tre."},"C4-00":{title:"D\xE9faut sonde \xE9changeur (R3T)",cause:"Sonde de temp\xE9rature \xE9changeur d\xE9fectueuse ou d\xE9branch\xE9e."},"C5-00":{title:"D\xE9faut thermistance \xE9changeur",cause:"Sonde de temp\xE9rature fluide hors plage."},"E1-00":{title:"Carte unit\xE9 ext\xE9rieure d\xE9fectueuse",cause:"D\xE9faut interne de la carte inverter ext\xE9rieure."},"E3-00":{title:"Pressostat haute pression activ\xE9",cause:"S\xE9curit\xE9 haute pression d\xE9clench\xE9e ; v\xE9rifiez d\xE9bit et purge."},"E5-00":{title:"Surchauffe / blocage compresseur",cause:"Compresseur inverter en surchauffe ou bloqu\xE9."},"E6-00":{title:"D\xE9faut d\xE9marrage compresseur",cause:"\xC9chec de d\xE9marrage du compresseur."},"E7-00":{title:"D\xE9faut ventilateur ext\xE9rieur",cause:"Moteur ventilateur bloqu\xE9 (glace/obstacle) ou d\xE9fectueux."},"FA-00":{title:"Pressostat haute pression d\xE9clench\xE9",cause:"Pression de refoulement anormalement \xE9lev\xE9e."},"HC-00":{title:"D\xE9faut sonde ballon ECS (R5T)",cause:"Sonde de temp\xE9rature du ballon d\xE9fectueuse ou d\xE9connect\xE9e."},"HJ-10":{title:"D\xE9faut capteur pression d'eau",cause:"Anomalie du capteur de pression hydraulique."}};var yt=new Map([["nl",ze],["en",Le],["de",$e],["fr",Ve]]),vt=new Map([["U4-00","warning"],["U2-00","warning"],["U2-01","warning"],["AH-00","warning"],["AJ-03","warning"],["89-01","protection"],["89-02","protection"],["89-03","protection"]]),_t=new Map([[1,"A"],[2,"C"],[3,"E"],[4,"H"],[5,"F"],[6,"J"],[7,"L"],[8,"P"],[9,"U"],[10,"9"],[11,"8"],[12,"7"]]),Ct=new Map([[0,"0"],[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"],[7,"7"],[8,"8"],[9,"9"],[10,"A"],[11,"H"],[12,"C"],[13,"J"],[14,"E"],[15,"F"]]),kt=new Set(["","OK","ON","OFF","NO","NA","N/A","NONE","0","00","00-00","UNKNOWN","UNAVAILABLE","NULL"]),Et=/^[ACEHFJLPU987][0-9AHCJEF](-\d{2})?$/;function Ue(a){return yt.get(a)??Le}function Ke(a){return Object.prototype.hasOwnProperty.call(a,"_unknown")?a._unknown:{title:"Unknown fault",cause:"Check Daikin MMI controller."}}function _e(a,e){if(a==null)return null;if(typeof a=="number")return!Number.isInteger(a)||a<0||a>255?null:a;if(typeof a!="string")return null;let t=a.trim();if(!t)return null;let r=t.toLowerCase();if(r==="unknown"||r==="unavailable"||r==="none"||r==="null")return null;let n;if(/^0x[0-9a-f]+$/i.test(t))n=Number.parseInt(t.slice(2),16);else if(e==="hex"){if(!/^[0-9a-f]+$/i.test(t))return null;n=Number.parseInt(t,16)}else{if(!/^\d+$/.test(t))return null;n=Number.parseInt(t,10)}return!Number.isInteger(n)||n<0||n>255?null:n}function Ge(a){return a===1?"error":a===2?"warning":a===8?"protection":"error"}function Ce(a,e="en",t){let r=Ue(e),n=Ke(r),i=a.trim().toUpperCase(),o,s=!1;if(Object.prototype.hasOwnProperty.call(r,i)&&i!=="_unknown")o=r[i],s=!0;else{let p=`${i.slice(0,2)}-*`;i.length>=2&&Object.prototype.hasOwnProperty.call(r,p)&&(o=r[p],s=!0)}let d=t??vt.get(i)??"error",l=o??n;return{active:!0,severity:d,code:i,title:l.title,cause:l.cause,known:s}}function Me(a){let e=a.locale??"en",t=_e(a.code1,a.radix);if(t===null)return null;if(t===0)return{active:!1};let r=Ge(t),n=Ue(e),i=Ke(n),o=_e(a.code2,a.radix);if(o===null)return{active:!0,severity:r,code:"UNKNOWN",title:i.title,cause:i.cause,known:!1};let s=o>>4&15,d=o&15,l=_t.get(s),p=Ct.get(d);if(!l||!p){let u=`0x${o.toString(16).toUpperCase().padStart(2,"0")}`;return{active:!0,severity:r,code:u,title:i.title,cause:i.cause,known:!1}}let b=`${l}${p}`,c=_e(a.subcode,a.radix);if(c===null)return Ce(b,e,r);let h=(c>>2).toString().padStart(2,"0");return Ce(`${b}-${h}`,e,r)}function He(a,e="en",t="daikin_p1p2"){let r=(a??"").trim().toUpperCase();return kt.has(r)?{active:!1}:t==="daikin_p1p2"?Et.test(r)?Ce(r,e):{active:!1}:{active:!0,severity:"error",code:r,title:r,cause:"",known:!1}}var xt={heating:["heating"],cooling:["cooling"],dhw:["dhw","hot_water","water_heating"],standby:["standby","idle"],off:["off"]},je=["heating","cooling","dhw","standby","off"],Dt=new Set(["heat_cool","auto","heat","cool"]);function be(a){if(a===!1)return"off";if(a===!0)return"on";if(typeof a=="string"){let e=a.trim().toLowerCase();return e.length>0?e:null}return null}function Xe(a){if(!a||typeof a!="object")throw new Error("Invalid card configuration");if(typeof a.entity!="string"||!a.entity.trim())throw new Error('Configuration requires a valid "entity" (climate.*)');let e=structuredClone(a),t=e.profile==="daikin_p1p2"?"daikin_p1p2":"generic",r=e.language&&["auto","nl","en","de","fr"].includes(e.language)?e.language:"auto",n=e.background_style==="neutral"?"neutral":"soft_fade",i=Number(e.debounce_ms),o=Number.isFinite(i)?Math.max(200,Math.min(2e3,Math.round(i))):700,s=e.dhw_control==="boiler"||e.dhw_control==="room"?e.dhw_control:"toggle",d=e.error_code_format==="dec"?"dec":"hex",l=typeof e.water_pressure_min=="number"&&Number.isFinite(e.water_pressure_min)?e.water_pressure_min:.8,p=new Set;if(Array.isArray(e.confirm_modes))for(let L of e.confirm_modes){let Z=be(L);Z&&p.add(Z)}let b;if(Array.isArray(e.hvac_modes)){let L=[];for(let Z of e.hvac_modes){let Y=be(Z);Y&&!L.includes(Y)&&L.push(Y)}L.length>0&&(b=L)}let c=new Map;for(let L of je)c.set(L,[...xt[L]]);if(e.action_map&&typeof e.action_map=="object"){let L=e.action_map;for(let Z of Object.keys(L)){let Y=be(Z);if(!Y||!je.includes(Y))continue;let se=Y,ce=L[Z];if(!Array.isArray(ce))continue;let ie=[];for(let de of ce){let te=be(de);te&&ie.push(te)}c.set(se,ie)}}let h=new Map;for(let[L,Z]of c.entries())for(let Y of Z)h.set(Y,L);let u=L=>typeof L=="string"&&L.trim().length>0?L.trim():void 0,m=e.entity.trim(),_=u(e.action_entity),D=u(e.defrost_entity),R=u(e.buh_entity),F=u(e.dhw_climate),H=u(e.dhw_temp_entity),E=u(e.error_code1_entity),f=u(e.error_code2_entity),T=u(e.error_subcode_entity),w=u(e.error_entity),V=u(e.outside_temp_entity),O=u(e.power_entity),S=u(e.flow_entity),j=u(e.water_pressure_entity),U=u(e.leaving_water_entity),N=u(e.return_water_entity),I=u(e.compressor_entity??e.compressor_rpm_entity),q=new Set([m]);for(let L of[_,D,R,F,H,E,f,T,w,V,O,S,j,U,N,I])L&&q.add(L);return{raw:e,entity:m,name:u(e.name),profile:t,language:r,backgroundStyle:n,debounceMs:o,minDeadband:typeof e.min_deadband=="number"&&Number.isFinite(e.min_deadband)&&e.min_deadband>=0?e.min_deadband:void 0,minTempOverride:typeof e.min_temp=="number"&&Number.isFinite(e.min_temp)?e.min_temp:void 0,maxTempOverride:typeof e.max_temp=="number"&&Number.isFinite(e.max_temp)?e.max_temp:void 0,stepOverride:typeof e.step=="number"&&Number.isFinite(e.step)&&e.step>0?e.step:void 0,confirmModes:p,hvacModesFilter:b,actionEntity:_,actionAliasMap:h,defrostEntity:D,buhEntity:R,dhwClimate:F,dhwTempEntity:H,dhwControl:s,errorCodeFormat:d,errorCode1Entity:E,errorCode2Entity:f,errorSubcodeEntity:T,errorEntity:w,outsideTempEntity:V,powerEntity:O,flowEntity:S,waterPressureEntity:j,waterPressureMin:l,leavingWaterEntity:U,returnWaterEntity:N,compressorEntity:I,watchedEntities:Array.from(q)}}function ee(a){if(!a)return!1;let e=(a.state??"").trim().toLowerCase();return e!==""&&e!=="unavailable"&&e!=="unknown"}function k(a){if(typeof a=="number")return Number.isFinite(a)?a:null;if(typeof a=="string"){let e=a.trim();if(!e)return null;let t=Number(e);return Number.isFinite(t)?t:null}return null}function Tt(a,e){let t=typeof e=="string"?e.trim().toLowerCase():"bar";return t===""||t==="bar"?a:t==="kpa"?a/100:t==="mpa"?a*10:t==="psi"?a*.0689476:null}function fe(a,e,t,r,n){let i=Math.ceil((r-e)/t-1e-9),o=Math.floor((n-e)/t+1e-9);if(o<i)return null;let s=Math.round((a-e)/t),d=Math.max(i,Math.min(o,s));return Math.round((e+d*t)*1e3)/1e3}function we(a,e){let t=e.tempUnit==="\xB0F",r=e.isDhw?t?86:30:t?59:15,n=e.isDhw?t?140:60:t?86:30,i=e.isDhw||t?1:.5,o=a?.attributes??{},s=e.minOverride??k(o.min_temp)??r,d=e.maxOverride??k(o.max_temp)??n,l=e.stepOverride??k(o.target_temp_step)??i,p=e.minDeadbandConfig??(t?2:1),b=Number.isFinite(s)&&Number.isFinite(d)&&d>s&&Number.isFinite(l)&&l>0,c=b?Math.round(Math.max(0,Math.ceil(p/l-1e-9))*l*1e3)/1e3:0,h={writable:!1,uiKind:"none",servicePayloadKind:"none",min:b?s:r,max:b?d:n,step:b?l:i,effectiveDeadband:c,canEditLow:!1,canEditHigh:!1};if(!ee(a)||!b)return h;let u=(a.state??"").trim().toLowerCase(),m=k(o.supported_features)??0,_=(m&1)!==0,D=(m&2)!==0;if(u==="off"||!_&&!D)return h;let R=k(o.temperature),F=k(o.target_temp_low),H=k(o.target_temp_high),E=R!==null,f=F!==null,T=H!==null;if(D&&f&&T&&(!_||u==="heat_cool"||u==="auto"||!E)){if(!Dt.has(u)||d-s+1e-9<c)return h;let V=Math.min(d,H-c),O=Math.max(s,F+c),S=fe(F,s,l,s,V)!==null,j=fe(H,s,l,O,d)!==null,U="none",N=!1,I=!1;u==="heat_cool"||u==="auto"?(U="dual",N=S,I=j):u==="heat"?(U="single_low",N=S):u==="cool"&&(U="single_high",I=j);let q=N||I;return{writable:q,uiKind:U,servicePayloadKind:q?"range":"none",min:s,max:d,step:l,effectiveDeadband:c,canEditLow:N,canEditHigh:I,lowBounds:S?[s,V]:void 0,highBounds:j?[O,d]:void 0}}return _&&E&&!(D&&(u==="heat_cool"||u==="auto"&&(f||T)))?{writable:!0,uiKind:"single",servicePayloadKind:"single",min:s,max:d,step:l,effectiveDeadband:c,canEditLow:!1,canEditHigh:!1}:h}function Ze(a){if(!ee(a))return!1;let e=a.state.trim().toLowerCase();if(e==="on"||e==="true"||e==="1")return!0;let t=k(e);return t!==null&&t>0}function St(a,e,t){if(e.profile==="daikin_p1p2"&&e.errorCode1Entity){let r=a.states[e.errorCode1Entity],n=e.errorCode2Entity?a.states[e.errorCode2Entity]:void 0,i=e.errorSubcodeEntity?a.states[e.errorSubcodeEntity]:void 0,o=Me({code1:r?.state,code2:n?.state,subcode:i?.state,radix:e.errorCodeFormat,locale:t});if(o!==null)return o.active?o:null}if(e.errorEntity){let r=a.states[e.errorEntity],n=He(r?.state,t,e.profile);return n.active?n:null}return null}function Ye(a,e,t,r){let n=typeof e=="string"?e.trim():"W",i=n.toLowerCase();return i==="kw"?`${x(a,t,1,r)} kW`:i==="w"||i===""?Math.abs(a)>=1e3?`${x(a/1e3,t,1,r)} kW`:`${Math.round(a)} W`:`${x(a,t,1,r)} ${n}`}function qe(a,e,t={}){let r=We(e.language,a.locale?.language),n=ge(r),i=a.locale?.number_format,o=a.themes?.darkMode??!0,s=a.config?.unit_system?.temperature==="\xB0F"?"\xB0F":"\xB0C",d=a.states[e.entity],l=e.dhwClimate?a.states[e.dhwClimate]:void 0,p=e.dhwTempEntity?a.states[e.dhwTempEntity]:void 0,b=e.name??(typeof d?.attributes?.friendly_name=="string"&&d.attributes.friendly_name.trim()?d.attributes.friendly_name.trim():e.entity),c=St(a,e,r),h=e.waterPressureEntity?a.states[e.waterPressureEntity]:void 0,u=ee(h)?k(h.state):null,m=u!==null?Tt(u,h?.attributes?.unit_of_measurement):null,_=m!==null&&m<e.waterPressureMin,D=e.flowEntity?a.states[e.flowEntity]:void 0,R=ee(D)?k(D.state):null,F=e.buhEntity?Ze(a.states[e.buhEntity]):!1,H=(ee(p)?k(p.state):null)??(ee(l)?k(l.attributes?.current_temperature):null),E=ee(l)?k(l.attributes?.temperature):null;if(!ee(d)){let v=we(void 0,{tempUnit:s,isDhw:!1});return{available:!1,title:b,tempUnit:s,locale:r,isDark:o,activeView:"room",controlledEntityId:void 0,targetSpec:v,ringMode:"unavailable",actionKind:"unavailable",roomHvacMode:"unavailable",availableModes:[],currentTemp:null,targetTemp:null,targetLow:null,targetHigh:null,roomCurrentTemp:null,roomTargetLabel:null,boilerTemp:H,boilerTarget:E,canPeekBoiler:!1,canPeekRoom:!1,defrostActive:!1,buhActive:F,lowPressureActive:_,waterPressureBar:m,flowRate:R,error:c,subBadges:[],footerItems:[],peekItems:[]}}let f=d.state.trim().toLowerCase(),T=d.attributes??{},w=Array.isArray(T.hvac_modes)?T.hvac_modes.map(v=>be(v)).filter(v=>v!==null):[],V=e.hvacModesFilter?e.hvacModesFilter.filter(v=>w.includes(v)):w,O=typeof T.hvac_action=="string"?T.hvac_action.trim().toLowerCase():"",S=null,j=!1;if(e.actionEntity){let v=a.states[e.actionEntity];if(ee(v)){let Q=e.actionAliasMap.get(v.state.trim().toLowerCase());Q&&(S=Q)}}S===null&&O&&(O==="heating"||O==="preheating"?S="heating":O==="cooling"?S="cooling":O==="defrosting"?(S="heating",j=!0):O==="idle"||O==="drying"||O==="fan"?S="standby":O==="off"&&(S="off")),S===null&&(S=f==="off"?"off":"standby"),S==="off"&&f!=="off"&&(S="standby");let U=j||(e.defrostEntity?Ze(a.states[e.defrostEntity]):!1),N=S==="dhw",I="room";N?e.dhwControl==="room"||e.dhwControl==="toggle"&&t.viewOverride==="room"?I="room":I="dhw":t.viewOverride==="dhw"&&(l||p)&&(I="dhw");let q=we(d,{tempUnit:s,isDhw:!1,minOverride:e.minTempOverride,maxOverride:e.maxTempOverride,stepOverride:e.stepOverride,minDeadbandConfig:e.minDeadband}),L=we(l,{tempUnit:s,isDhw:!0}),Z=I==="dhw"?L:q,Y=I==="dhw"?L.writable?e.dhwClimate:void 0:q.writable?e.entity:void 0,se=k(T.current_temperature),ce=k(T.temperature),ie=k(T.target_temp_low),de=k(T.target_temp_high),te=null;q.uiKind==="dual"&&ie!==null&&de!==null?te=`${x(ie,r,1,i)}\xB0\u2013${x(de,r,1,i)}\xB0`:q.uiKind==="single_low"&&ie!==null?te=`${x(ie,r,1,i)}\xB0`:q.uiKind==="single_high"&&de!==null?te=`${x(de,r,1,i)}\xB0`:ce!==null?te=`${x(ce,r,1,i)}\xB0`:ie!==null&&(te=`${x(ie,r,1,i)}\xB0`);let ue,le,ye=v=>v==="heat"?"heat":v==="cool"?"cool":v==="auto"||v==="heat_cool"?"auto":v==="off"?"off":"heat";c&&c.severity==="error"?(ue="error",le="error"):I==="dhw"?(ue="dhw",le=N?"dhw":"standby"):f==="off"?(ue="off",le="off"):(ue=ye(f),S==="heating"?le="heating":S==="cooling"?le="cooling":S==="dhw"?le="dhw":le="standby");let oe=[];c&&oe.push({kind:c.severity,label:`${n.badges.code_prefix} ${c.code}`,detail:c.title}),U&&oe.length<2&&oe.push({kind:"defrost",label:n.badges.defrost}),F&&oe.length<2&&oe.push({kind:"buh",label:n.badges.buh}),_&&oe.length<2&&oe.push({kind:"low_pressure",label:`${n.badges.low_pressure} (${x(m,r,1,i)} bar)`});let J=[],W=e.outsideTempEntity?a.states[e.outsideTempEntity]:void 0,A=ee(W)?k(W.state):null,P=e.powerEntity?a.states[e.powerEntity]:void 0,M=ee(P)?k(P.state):null,z=I==="dhw"&&(e.dhwControl==="toggle"||!N),re=I==="room"&&e.dhwControl==="toggle"&&!!(l||p);if(I==="dhw"){if(se!==null){let v=te?`${x(se,r,1,i)}\xB0 / ${te}`:`${x(se,r,1,i)}\xB0`;J.push({key:"room",label:n.labels.room,value:v,interactive:z?"toggle_room":void 0})}A!==null&&J.push({key:"outside",label:n.labels.outside,value:`${x(A,r,1,i)}\xB0`}),M!==null&&J.push({key:"power",label:"",value:Ye(M,P?.attributes?.unit_of_measurement,r,i)})}else A!==null&&J.push({key:"outside",label:n.labels.outside,value:`${x(A,r,1,i)}\xB0`}),c&&m!==null?(J.push({key:"pressure",label:"",value:`${x(m,r,1,i)} bar`}),R!==null&&J.push({key:"flow",label:"",value:`${x(R,r,1,i)} L/min`})):U&&R!==null?(H!==null&&J.push({key:"boiler",label:n.labels.boiler,value:`${x(H,r,0,i)}\xB0`,interactive:re?"toggle_boiler":void 0}),J.push({key:"flow",label:"",value:`${x(R,r,0,i)} L/min`})):(M!==null&&J.push({key:"power",label:"",value:Ye(M,P?.attributes?.unit_of_measurement,r,i)}),H!==null&&J.push({key:"boiler",label:n.labels.boiler,value:`${x(H,r,0,i)}\xB0`,interactive:re?"toggle_boiler":void 0}));let ne=[],pe=e.leavingWaterEntity?a.states[e.leavingWaterEntity]:void 0,$=e.returnWaterEntity?a.states[e.returnWaterEntity]:void 0,K=ee(pe)?k(pe.state):null,G=ee($)?k($.state):null;K!==null&&ne.push({key:"lwt",label:n.labels.lwt,value:`${x(K,r,1,i)}\xB0`}),G!==null&&ne.push({key:"rwt",label:n.labels.rwt,value:`${x(G,r,1,i)}\xB0`}),K!==null&&G!==null&&ne.push({key:"delta_t",label:n.labels.delta_t,value:`${x(K-G,r,1,i)}\xB0`}),R!==null&&ne.push({key:"flow",label:n.labels.flow,value:`${x(R,r,1,i)} L/min`}),m!==null&&ne.push({key:"pressure",label:n.labels.pressure,value:`${x(m,r,2,i)} bar`});let B=e.compressorEntity?a.states[e.compressorEntity]:void 0;if(ee(B)){let v=k(B.state);if(v!==null){let Q=typeof B.attributes?.unit_of_measurement=="string"&&B.attributes.unit_of_measurement.trim()?` ${B.attributes.unit_of_measurement.trim()}`:"";ne.push({key:"compressor",label:n.labels.compressor,value:`${x(v,r,0,i)}${Q}`})}}return{available:!0,title:b,tempUnit:s,locale:r,isDark:o,activeView:I,controlledEntityId:Y,targetSpec:Z,ringMode:ue,actionKind:le,roomHvacMode:f,availableModes:V,currentTemp:I==="dhw"?H:se,targetTemp:I==="dhw"?E:ce,targetLow:I==="dhw"?null:ie,targetHigh:I==="dhw"?null:de,roomCurrentTemp:se,roomTargetLabel:te,boilerTemp:H,boilerTarget:E,canPeekBoiler:re,canPeekRoom:z,defrostActive:U,buhActive:F,lowPressureActive:_,waterPressureBar:m,flowRate:R,error:c,subBadges:oe,footerItems:J,peekItems:ne}}var At=12e3,Ft=1500,Lt=1e4,ke=class{cb;generationSeq=0;pendingByEntity=new Map;debounceTimers=new Map;echoTimers=new Map;dragDraft=null;focusZoomValue=null;focusZoomEntityId=null;focusZoomTimer=null;viewOverride=null;peekTimer=null;deferredPeekClear=!1;writeErrorNotice=null;writeErrorTimer=null;constructor(e){this.cb=e}getViewOverride(){return this.viewOverride}getDragDraft(){return this.dragDraft}getFocusZoom(e){return!e||this.focusZoomEntityId!==e?null:this.focusZoomValue}getWriteErrorNotice(){return this.writeErrorNotice}hasActiveInteraction(){if(this.dragDraft!==null)return!0;for(let e of this.pendingByEntity.values())if(e.dirty)return!0;return!1}getPending(e){if(e)return this.pendingByEntity.get(e)}getEffectiveSetpoints(e,t,r,n){if(!e)return{temperature:t,low:r,high:n};let i=this.pendingByEntity.get(e),o=i?.temperature??t,s=i?.targetTempLow??r,d=i?.targetTempHigh??n;return this.dragDraft&&this.dragDraft.entityId===e&&(this.dragDraft.handle==="temperature"&&(o=this.dragDraft.draftValue),this.dragDraft.handle==="low"&&(s=this.dragDraft.draftValue),this.dragDraft.handle==="high"&&(d=this.dragDraft.draftValue)),{temperature:o,low:s,high:d}}reconcileWithHass(e){for(let[t,r]of this.pendingByEntity.entries()){if(r.dirty)continue;let n=e.states[t];if(n){if(r.payloadKind==="single"&&r.temperature!==void 0){let i=k(n.attributes?.temperature);i!==null&&Math.abs(i-r.temperature)<.01&&this.clearPendingRecord(t)}else if(r.payloadKind==="range"&&r.targetTempLow!==void 0&&r.targetTempHigh!==void 0){let i=k(n.attributes?.target_temp_low),o=k(n.attributes?.target_temp_high);i!==null&&o!==null&&Math.abs(i-r.targetTempLow)<.01&&Math.abs(o-r.targetTempHigh)<.01&&this.clearPendingRecord(t)}}}}setViewOverride(e){this.abortDragWithoutWrite(),this.flushAllDirty(),this.clearPeekTimer(),this.deferredPeekClear=!1,this.viewOverride=e,e!==null&&this.armPeekTimer(),this.cb.onChange()}armPeekTimer(){this.clearPeekTimer(),this.peekTimer=setTimeout(()=>{if(this.peekTimer=null,this.hasActiveInteraction()){this.deferredPeekClear=!0;return}this.viewOverride=null,this.deferredPeekClear=!1,this.cb.onChange()},Lt)}restartPeekTimerIfActive(){this.viewOverride!==null&&(this.deferredPeekClear=!1,this.armPeekTimer())}clearPeekTimer(){this.peekTimer!==null&&(clearTimeout(this.peekTimer),this.peekTimer=null)}triggerFocusZoom(e,t,r=!1){this.focusZoomEntityId=e,this.focusZoomValue=t,this.focusZoomTimer!==null&&(clearTimeout(this.focusZoomTimer),this.focusZoomTimer=null),r||(this.focusZoomTimer=setTimeout(()=>{this.focusZoomTimer=null,this.focusZoomValue=null,this.focusZoomEntityId=null,this.cb.onChange()},Ft))}stepSetpoint(e,t,r,n){if(!t.writable||t.servicePayloadKind==="none")return!1;let o=this.cb.getHass()?.states[e];if(!o)return!1;let s=this.getEffectiveSetpoints(e,k(o.attributes?.temperature),k(o.attributes?.target_temp_low),k(o.attributes?.target_temp_high));if(t.servicePayloadKind==="single"){if(r!=="temperature"||s.temperature===null)return!1;let c=n.absolute!==void 0?n.absolute:s.temperature+(n.delta??0),h=fe(c,t.min,t.step,t.min,t.max);if(h===null||Math.abs(h-s.temperature)<1e-6)return!1;let u=this.pendingByEntity.get(e),m=++this.generationSeq;return this.pendingByEntity.set(e,{entityId:e,payloadKind:"single",generation:m,temperature:h,dirty:!0,dispatchedAt:u?.dispatchedAt}),this.restartPeekTimerIfActive(),this.triggerFocusZoom(e,h,!1),this.armDebounce(e),this.cb.onChange(),!0}if(s.low===null||s.high===null)return!1;let d=s.low,l=s.high;if(r==="low"){if(!t.canEditLow)return!1;let c=Math.min(t.max,l-t.effectiveDeadband),h=n.absolute!==void 0?n.absolute:d+(n.delta??0),u=fe(h,t.min,t.step,t.min,c);if(u===null||Math.abs(u-d)<1e-6)return!1;d=u}else if(r==="high"){if(!t.canEditHigh)return!1;let c=Math.max(t.min,d+t.effectiveDeadband),h=n.absolute!==void 0?n.absolute:l+(n.delta??0),u=fe(h,t.min,t.step,c,t.max);if(u===null||Math.abs(u-l)<1e-6)return!1;l=u}else return!1;let p=this.pendingByEntity.get(e),b=++this.generationSeq;return this.pendingByEntity.set(e,{entityId:e,payloadKind:"range",generation:b,targetTempLow:d,targetTempHigh:l,dirty:!0,dispatchedAt:p?.dispatchedAt}),this.restartPeekTimerIfActive(),this.triggerFocusZoom(e,r==="low"?d:l,!1),this.armDebounce(e),this.cb.onChange(),!0}startDrag(e,t,r,n,i){return this.dragDraft!==null||!r.writable||r.servicePayloadKind==="none"||n==="low"&&!r.canEditLow||n==="high"&&!r.canEditHigh?!1:(this.clearDebounceTimer(t),this.dragDraft={pointerId:e,entityId:t,payloadKind:r.servicePayloadKind,handle:n,scaleMin:r.min,scaleMax:r.max,step:r.step,draftValue:i},this.restartPeekTimerIfActive(),this.triggerFocusZoom(t,i,!0),this.cb.onChange(),!0)}updateDrag(e,t,r){let n=this.dragDraft;if(!n||n.pointerId!==e)return;let o=this.cb.getHass()?.states[n.entityId],s=this.getEffectiveSetpoints(n.entityId,k(o?.attributes?.temperature),k(o?.attributes?.target_temp_low),k(o?.attributes?.target_temp_high)),d=n.scaleMin,l=n.scaleMax;n.payloadKind==="range"&&(n.handle==="low"&&s.high!==null?l=Math.min(n.scaleMax,s.high-r.effectiveDeadband):n.handle==="high"&&s.low!==null&&(d=Math.max(n.scaleMin,s.low+r.effectiveDeadband)));let p=fe(t,n.scaleMin,n.step,d,l);p!==null&&(Math.abs(p-n.draftValue)<1e-6||(n.draftValue=p,this.triggerFocusZoom(n.entityId,p,!0),this.cb.onChange()))}endDrag(e){let t=this.dragDraft;if(!t||t.pointerId!==e)return;this.dragDraft=null;let n=this.cb.getHass()?.states[t.entityId],i=this.pendingByEntity.get(t.entityId),o=k(n?.attributes?.temperature),s=k(n?.attributes?.target_temp_low),d=k(n?.attributes?.target_temp_high),l=++this.generationSeq;if(t.payloadKind==="single"){let p=t.draftValue;o===null||Math.abs(p-o)>=1e-6?(this.pendingByEntity.set(t.entityId,{entityId:t.entityId,payloadKind:"single",generation:l,temperature:p,dirty:!0}),this.triggerFocusZoom(t.entityId,p,!1),this.dispatchPending(t.entityId)):(this.clearPendingRecord(t.entityId),this.triggerFocusZoom(t.entityId,p,!1))}else{let p=i?.targetTempLow??s,b=i?.targetTempHigh??d,c=t.handle==="low"?t.draftValue:p,h=t.handle==="high"?t.draftValue:b;c!==null&&h!==null&&(s===null||d===null||Math.abs(c-s)>=1e-6||Math.abs(h-d)>=1e-6?(this.pendingByEntity.set(t.entityId,{entityId:t.entityId,payloadKind:"range",generation:l,targetTempLow:c,targetTempHigh:h,dirty:!0}),this.triggerFocusZoom(t.entityId,t.draftValue,!1),this.dispatchPending(t.entityId)):(this.clearPendingRecord(t.entityId),this.triggerFocusZoom(t.entityId,t.draftValue,!1)))}this.maybeRunDeferredPeekClear(),this.cb.onChange()}cancelDrag(e){let t=this.dragDraft;if(!t||e!==void 0&&t.pointerId!==e)return;let r=t.entityId;this.dragDraft=null,this.focusZoomTimer!==null&&(clearTimeout(this.focusZoomTimer),this.focusZoomTimer=null),this.focusZoomValue=null,this.focusZoomEntityId=null;let n=this.pendingByEntity.get(r);n&&n.dirty?this.armDebounce(r):this.maybeRunDeferredPeekClear(),this.cb.onChange()}abortDragWithoutWrite(){this.dragDraft&&this.cancelDrag(this.dragDraft.pointerId)}armDebounce(e){this.clearDebounceTimer(e);let t=this.cb.getDebounceMs(),r=setTimeout(()=>{this.debounceTimers.delete(e),this.dispatchPending(e)},t);this.debounceTimers.set(e,r)}clearDebounceTimer(e){let t=this.debounceTimers.get(e);t!==void 0&&(clearTimeout(t),this.debounceTimers.delete(e))}clearEchoTimer(e){let t=this.echoTimers.get(e);t!==void 0&&(clearTimeout(t),this.echoTimers.delete(e))}clearPendingRecord(e){this.clearDebounceTimer(e),this.clearEchoTimer(e),this.pendingByEntity.delete(e)}maybeRunDeferredPeekClear(){this.deferredPeekClear&&!this.hasActiveInteraction()&&(this.deferredPeekClear=!1,this.viewOverride=null)}showWriteError(e){this.writeErrorNotice=e,this.writeErrorTimer!==null&&clearTimeout(this.writeErrorTimer),this.writeErrorTimer=setTimeout(()=>{this.writeErrorTimer=null,this.writeErrorNotice=null,this.cb.onChange()},4e3)}flushAllDirty(){let e=[];for(let[t,r]of this.pendingByEntity.entries())r.dirty&&e.push(t);for(let t of e)this.clearDebounceTimer(t),this.dispatchPending(t)}flushEntity(e){this.dragDraft?.entityId===e&&this.cancelDrag(this.dragDraft.pointerId);let t=this.pendingByEntity.get(e);t&&t.dirty&&(this.clearDebounceTimer(e),this.dispatchPending(e))}dispatchPending(e){let t=this.pendingByEntity.get(e);if(!t||!t.dirty)return;let r=this.cb.getHass(),n=this.cb.getTargetSpecForEntity(e);if(!r||!n||!n.writable||n.servicePayloadKind!==t.payloadKind){this.clearPendingRecord(e),this.showWriteError("write_failed"),this.maybeRunDeferredPeekClear(),this.cb.onChange();return}let i={entity_id:e};if(t.payloadKind==="single"){if(t.temperature===void 0){this.clearPendingRecord(e);return}i.temperature=t.temperature}else{if(t.targetTempLow===void 0||t.targetTempHigh===void 0){this.clearPendingRecord(e);return}i.target_temp_low=t.targetTempLow,i.target_temp_high=t.targetTempHigh}t.dirty=!1,t.dispatchedAt=Date.now();let o=t.generation;this.clearEchoTimer(e);let s=setTimeout(()=>{this.echoTimers.delete(e);let d=this.pendingByEntity.get(e);d&&d.generation===o&&!d.dirty&&(this.pendingByEntity.delete(e),this.cb.onChange())},At);this.echoTimers.set(e,s),Promise.resolve().then(()=>r.callService("climate","set_temperature",i)).then(()=>{this.maybeRunDeferredPeekClear(),this.cb.onChange()}).catch(d=>{let l=this.pendingByEntity.get(e);l&&l.generation===o&&(this.clearPendingRecord(e),this.showWriteError("write_failed"),this.cb.onError(e,d),this.maybeRunDeferredPeekClear(),this.cb.onChange())})}dispose(){this.abortDragWithoutWrite(),this.flushAllDirty();for(let e of this.debounceTimers.values())clearTimeout(e);for(let e of this.echoTimers.values())clearTimeout(e);this.debounceTimers.clear(),this.echoTimers.clear(),this.clearPeekTimer(),this.focusZoomTimer!==null&&(clearTimeout(this.focusZoomTimer),this.focusZoomTimer=null),this.writeErrorTimer!==null&&(clearTimeout(this.writeErrorTimer),this.writeErrorTimer=null)}};var Mt="http://www.w3.org/2000/svg";function C(a,e){let t=document.createElementNS(Mt,a);for(let[r,n]of Object.entries(e))t.setAttribute(r,n);return t}function X(a,e,t,r){let n=r*Math.PI/180;return[a+t*Math.cos(n),e+t*Math.sin(n)]}function Ie(a,e,t){let r=t-e;return r<=0?135:135+Math.max(0,Math.min(1,(a-e)/r))*270}function Pe(a,e,t,r){let n=a-160,i=e-152,o=Math.hypot(n,i),s=Math.atan2(i,n)*180/Math.PI;s<0&&(s+=360);let d=s-135;d<0&&(d+=360);let l=d;d>270&&(l=d>=315?0:270);let p=Math.max(0,Math.min(1,l/270));return{value:t+p*(r-t),radius:o,angleDeg:s}}function Ht(a,e,t,r,n){let i=t,o=t*.28,s=`M ${a.toFixed(2)} ${(e-i).toFixed(2)} L ${(a+o).toFixed(2)} ${(e-o).toFixed(2)} L ${(a+i).toFixed(2)} ${e.toFixed(2)} L ${(a+o).toFixed(2)} ${(e+o).toFixed(2)} L ${a.toFixed(2)} ${(e+i).toFixed(2)} L ${(a-o).toFixed(2)} ${(e+o).toFixed(2)} L ${(a-i).toFixed(2)} ${e.toFixed(2)} L ${(a-o).toFixed(2)} ${(e-o).toFixed(2)} Z`;return C("path",{d:s,fill:r,opacity:n.toFixed(2),class:"frost-glint"})}function Je(a){let{uid:e,state:t,effTemp:r,effLow:n,effHigh:i,centerDisplay:o,centerColor:s,isZoomingTarget:d}=a,l=!t.isDark,{min:p,max:b,step:c,uiKind:h}=t.targetSpec,u=l?"#EA580C":"#FB923C",m=l?"#0284C7":"#38BDF8",_=l?"#7C3AED":"#C084FC",D=l?"#DC2626":"#EF4444",R=l?"#94A3B8":"#6B7280",F=l?"#0F172A":"#FFFFFF",H=l?"#0F172A":"#FFFFFF",E=C("svg",{viewBox:"0 0 320 310",class:`dial-svg${t.defrostActive?" is-defrost":""}`}),f=t.ringMode,T=t.actionKind,w=t.defrostActive&&f!=="error"&&f!=="off"&&f!=="unavailable";if(w){let W=C("defs",{}),A=f==="dhw"?_:l?"#F97316":"#FB923C",P=C("radialGradient",{id:`${e}-fa`,gradientUnits:"userSpaceOnUse",cx:String(160),cy:String(152),r:"130"});l?(P.appendChild(C("stop",{offset:"72%","stop-color":A})),P.appendChild(C("stop",{offset:"83%","stop-color":"#38BDF8"})),P.appendChild(C("stop",{offset:"93%","stop-color":"#7DD3FC"})),P.appendChild(C("stop",{offset:"100%","stop-color":"#BAE6FD"}))):(P.appendChild(C("stop",{offset:"73%","stop-color":A})),P.appendChild(C("stop",{offset:"84%","stop-color":"#38BDF8"})),P.appendChild(C("stop",{offset:"93%","stop-color":"#BAE6FD"})),P.appendChild(C("stop",{offset:"100%","stop-color":"#FFFFFF"})));let M=C("radialGradient",{id:`${e}-fi`,gradientUnits:"userSpaceOnUse",cx:String(160),cy:String(152),r:"126"});l?(M.appendChild(C("stop",{offset:"76%","stop-color":"#7DD3FC","stop-opacity":"0.22"})),M.appendChild(C("stop",{offset:"91%","stop-color":"#38BDF8","stop-opacity":"0.36"})),M.appendChild(C("stop",{offset:"100%","stop-color":"#7DD3FC","stop-opacity":"0.55"}))):(M.appendChild(C("stop",{offset:"78%","stop-color":"#38BDF8","stop-opacity":"0.16"})),M.appendChild(C("stop",{offset:"92%","stop-color":"#BAE6FD","stop-opacity":"0.34"})),M.appendChild(C("stop",{offset:"100%","stop-color":"#FFFFFF","stop-opacity":"0.55"})));let z=C("filter",{id:`${e}-fg`,x:"-25%",y:"-25%",width:"150%",height:"150%"});z.appendChild(C("feGaussianBlur",{stdDeviation:l?"2.2":"3.2",result:"b"}));let re=C("feMerge",{});re.appendChild(C("feMergeNode",{in:"b"})),re.appendChild(C("feMergeNode",{in:"SourceGraphic"})),z.appendChild(re),W.appendChild(P),W.appendChild(M),W.appendChild(z),E.appendChild(W)}let V=Math.max(1,Math.round((b-p)/c)),O=V>45?Math.ceil(V/36):1,S=h==="single"?r:h==="single_low"?n:h==="single_high"?i:r??n,j=h==="dual"?n:null,U=h==="dual"?i:null,N=t.currentTemp,I=N!==null?Math.max(0,Math.min(V,Math.round((N-p)/c))):-1,q=C("g",{class:"ticks-base"}),L=C("g",{class:w?"ticks-active frost-shimmer":"ticks-active",...w?{filter:`url(#${e}-fg)`}:{}}),Z=C("g",{class:"ticks-detail"});for(let W=0;W<=V;W+=O){let A=p+W*c,P=Ie(A,p,b),M=Math.abs(A-Math.round(A))<.01,z=I>=0&&Math.abs(W-I)<O/2+.01&&O===1&&W===I,re=S!==null&&h!=="dual"&&Math.abs(A-S)<c*.45,ne=j!==null&&Math.abs(A-j)<c*.45,pe=U!==null&&Math.abs(A-U)<c*.45,$=M?123:120,K=M?101:104,G=M?6.2:5,B=H,v=l?.16:.18,Q=!1;if(f==="off"||f==="unavailable")B=R,v=M?.24:.16,z&&(K=98,$=125,G=6.8,v=.58);else if(f==="error")B=D,v=M?.8:.45,z&&(K=96,$=126,G=7.2,B=F,v=.95);else if(f==="auto"&&j!==null&&U!==null)ne?(K=95,$=127,G=7.6,B=w?`url(#${e}-fa)`:u,v=1,Q=!0):pe?(K=95,$=127,G=7.6,B=m,v=1,Q=!0):z?(K=97,$=125,G=7,B=F,v=.96,Q=!0):T==="heating"&&N!==null&&N<=A&&A<=j?(K=99,$=124,G=6.8,B=w?`url(#${e}-fa)`:u,v=.95,Q=!0):T==="cooling"&&N!==null&&U<=A&&A<=N?(K=99,$=124,G=6.8,B=m,v=.95,Q=!0):A<j?(B=w?`url(#${e}-fi)`:u,v=w?1:T==="standby"?.46:.35):A>U?(B=m,v=T==="standby"?.46:.35):(B=H,v=l?.16:.19);else{let he=f==="cool"?m:f==="dhw"?_:u,me=N!==null&&S!==null&&A>=Math.min(N,S)-.05&&A<=Math.max(N,S)+.05;re?(K=95,$=127,G=7.8,B=w?`url(#${e}-fa)`:he,v=1,Q=!0):z?(K=97,$=125,G=7,B=F,v=.95,Q=!0):(T==="heating"||T==="cooling"||T==="dhw")&&me?(K=99,$=124,G=6.8,B=w?`url(#${e}-fa)`:he,v=.95,Q=!0):w?(B=`url(#${e}-fi)`,v=1):T==="standby"?(B=he,S!==null&&A<=S?v=M?.44:.32:v=M?.16:.11):(B=he,v=M?.24:.15)}let[it,ot]=X(160,152,K,P),[at,st]=X(160,152,$,P),Re=C("line",{x1:it.toFixed(2),y1:ot.toFixed(2),x2:at.toFixed(2),y2:st.toFixed(2),stroke:B,"stroke-width":G.toFixed(1),"stroke-linecap":"round",opacity:v.toFixed(2)});if(Q){if(L.appendChild(Re),w&&!z){let[he,me]=X(160,152,K+10,P),[De,Te]=X(160,152,$-1,P);Z.appendChild(C("line",{x1:he.toFixed(2),y1:me.toFixed(2),x2:De.toFixed(2),y2:Te.toFixed(2),stroke:"#FFFFFF","stroke-width":"1.5","stroke-linecap":"round",opacity:l?"0.68":"0.74"}))}}else if(q.appendChild(Re),w&&M){let[he,me]=X(160,152,$-4.5,P),[De,Te]=X(160,152,$+.5,P);Z.appendChild(C("line",{x1:he.toFixed(2),y1:me.toFixed(2),x2:De.toFixed(2),y2:Te.toFixed(2),stroke:l?"#7DD3FC":"#E0F2FE","stroke-width":"2.0","stroke-linecap":"round",opacity:l?"0.62":"0.55"}))}}if(O>1&&N!==null&&f!=="unavailable"){let W=Ie(N,p,b),[A,P]=X(160,152,97,W),[M,z]=X(160,152,125,W);L.appendChild(C("line",{x1:A.toFixed(2),y1:P.toFixed(2),x2:M.toFixed(2),y2:z.toFixed(2),stroke:f==="off"?R:F,"stroke-width":"7.0","stroke-linecap":"round",opacity:f==="off"?"0.58":"0.96"}))}if(w){let W=l?"#38BDF8":"#E0F2FE",A=[[.23,130,4.2],[.3,133,5],[.37,131,3.8],[.53,129,3.2],[.08,129,3],[.83,129,3]];for(let[P,M,z]of A){let[re,ne]=X(160,152,M,135+P*270);Z.appendChild(Ht(re,ne,z,W,l?.72:.82))}}E.appendChild(q),E.appendChild(L),E.appendChild(Z);let Y=C("g",{class:"dial-handles"}),se=(W,A,P,M)=>{let z=Ie(W,p,b),[re,ne]=X(160,152,136,z);if(O>1){let[pe,$]=X(160,152,95,z),[K,G]=X(160,152,127,z);Y.appendChild(C("line",{x1:pe.toFixed(2),y1:$.toFixed(2),x2:K.toFixed(2),y2:G.toFixed(2),stroke:A,"stroke-width":"7.6","stroke-linecap":"round"}))}if(Y.appendChild(C("circle",{cx:re.toFixed(2),cy:ne.toFixed(2),r:"4.4",fill:A,class:"setpoint-dot"})),M){let[pe,$]=X(160,152,118,z);Y.appendChild(C("circle",{cx:pe.toFixed(2),cy:$.toFixed(2),r:"22",fill:"transparent",class:"grab-handle","data-handle":P}))}};f!=="off"&&f!=="error"&&f!=="unavailable"&&(h==="dual"&&j!==null&&U!==null?(se(j,u,"low",t.targetSpec.canEditLow),se(U,m,"high",t.targetSpec.canEditHigh)):S!==null&&se(S,h==="single_high"||f==="cool"?m:f==="dhw"?_:u,h==="single_low"?"low":h==="single_high"?"high":"temperature",t.targetSpec.writable)),E.appendChild(Y);let[ce,ie]=X(160,152,136,132),[de,te]=X(160,152,136,48),ue=l?"#94A3B8":"#6B7280",le=C("text",{x:(ce-2).toFixed(1),y:(ie+10).toFixed(1),"text-anchor":"middle","font-size":"10","font-weight":"600",fill:ue});le.textContent=`${Math.round(p)}\xB0`,E.appendChild(le);let ye=C("text",{x:(de+2).toFixed(1),y:(te+10).toFixed(1),"text-anchor":"middle","font-size":"10","font-weight":"600",fill:ue});ye.textContent=`${Math.round(b)}\xB0`,E.appendChild(ye);let oe=C("text",{x:String(160),y:String(170),"text-anchor":"middle","font-size":d?"52":"50","font-weight":"700","letter-spacing":"-1.5",fill:s,class:d?"center-temp is-zoom":"center-temp"});oe.textContent=o;let J=C("tspan",{"font-size":"27","font-weight":"400",dy:"-17"});return J.textContent="\xB0",oe.appendChild(J),E.appendChild(oe),E}var It="http://www.w3.org/2000/svg";function y(a,e){let t=document.createElementNS(It,a);for(let[r,n]of Object.entries(e))t.setAttribute(r,n);return t}var Qe="M12.9 2.3c.3 2.5-1.1 4.4-2.4 5.9-1.1 1.2-2.2 2.4-2.2 4.3 0 1.4.8 2.6 1.9 3.2-.4-.8-.5-1.7-.1-2.6.4-.9 1.2-1.5 1.8-2.2.3 1.4 1.3 2.3 1.9 3.3.5.9.6 2 .2 3 1.9-1.1 3.1-3.1 3.1-5.5 0-3.4-2.1-6.9-4.2-9.4zM12 22c-4.1 0-7.5-3.2-7.5-7.4 0-3.1 1.8-5.7 3.6-7.7 1.4-1.6 2.8-3.1 3.1-5.4.1-.5.7-.7 1.1-.4 3.4 2.6 7.2 7.5 7.2 13.5 0 4.2-3.4 7.4-7.5 7.4z";function et(a,e,t="2"){let r=y("g",{fill:"none",stroke:e,"stroke-width":t,"stroke-linecap":"round","stroke-linejoin":"round"}),n=[["12","2.2","12","21.8"],["3.5","7.1","20.5","16.9"],["20.5","7.1","3.5","16.9"]];for(let[o,s,d,l]of n)r.appendChild(y("line",{x1:o,y1:s,x2:d,y2:l}));let i=["9.3 4.7 12 7.2 14.7 4.7","14.7 19.3 12 16.8 9.3 19.3","5.0 10.8 8.3 9.9 7.5 6.5","19.0 13.2 15.7 14.1 16.5 17.5","16.5 6.5 15.7 9.9 19.0 10.8","7.5 17.5 8.3 14.1 5.0 13.2"];for(let o of i)r.appendChild(y("polyline",{points:o}));a.appendChild(r)}function ae(a,e,t="currentColor",r={}){let n=y("svg",{viewBox:"0 0 24 24",width:String(e),height:String(e),"aria-hidden":"true",focusable:"false"});switch(a){case"flame":n.appendChild(y("path",{d:Qe,fill:t}));break;case"snow":et(n,t,"2");break;case"drop":n.appendChild(y("path",{d:"M12 2.4C12 2.4 5.5 9.6 5.5 14.5A6.5 6.5 0 0 0 12 21a6.5 6.5 0 0 0 6.5-6.5C18.5 9.6 12 2.4 12 2.4zm-2.3 13.8a3.2 3.2 0 0 1-1.9-2.9c0-.4.3-.7.7-.7s.7.3.7.7c0 .8.5 1.5 1.2 1.8.4.2.5.6.3 1-.2.3-.6.4-1 .1z",fill:t}));break;case"defrost":{let i=y("g",{fill:"none",stroke:t,"stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"});i.appendChild(y("line",{x1:"9.5",y1:"3",x2:"9.5",y2:"18.5"})),i.appendChild(y("line",{x1:"3",y1:"6.8",x2:"15.5",y2:"14"})),i.appendChild(y("line",{x1:"15.5",y1:"6.8",x2:"3",y2:"14"})),i.appendChild(y("polyline",{points:"7.4 5 9.5 7 11.6 5"})),i.appendChild(y("polyline",{points:"4.3 9.7 7 9.1 6.3 6.5"})),n.appendChild(i),n.appendChild(y("path",{d:"M18.2 12.2c0 0-3.3 3.7-3.3 6a3.3 3.3 0 0 0 6.6 0c0-2.3-3.3-6-3.3-6z",fill:t}));break}case"power":{let i=y("g",{fill:"none",stroke:t,"stroke-width":"2.2","stroke-linecap":"round"});i.appendChild(y("path",{d:"M18.36 6.64a9 9 0 1 1-12.73 0"})),i.appendChild(y("line",{x1:"12",y1:"2",x2:"12",y2:"12"})),n.appendChild(i);break}case"alert":{let i=y("g",{fill:"none",stroke:t,"stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"});i.appendChild(y("path",{d:"M10.3 3.9 1.8 18.5A2 2 0 0 0 3.5 21.5h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"})),i.appendChild(y("line",{x1:"12",y1:"9.5",x2:"12",y2:"14"})),i.appendChild(y("circle",{cx:"12",cy:"17.5",r:"0.9",fill:t})),n.appendChild(i);break}case"minus":n.appendChild(y("line",{x1:"6",y1:"12",x2:"18",y2:"12",stroke:t,"stroke-width":"2.5","stroke-linecap":"round"}));break;case"plus":{let i=y("g",{stroke:t,"stroke-width":"2.5","stroke-linecap":"round"});i.appendChild(y("line",{x1:"12",y1:"6",x2:"12",y2:"18"})),i.appendChild(y("line",{x1:"6",y1:"12",x2:"18",y2:"12"})),n.appendChild(i);break}case"dots":for(let i of["5","12","19"])n.appendChild(y("circle",{cx:"12",cy:i,r:"1.7",fill:t}));break;case"dry":n.appendChild(y("path",{d:"M12 2.5C12 2.5 6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5z",fill:"none",stroke:t,"stroke-width":"2"}));break;case"fan":{let i=y("g",{fill:"none",stroke:t,"stroke-width":"2","stroke-linecap":"round"});i.appendChild(y("circle",{cx:"12",cy:"12",r:"2.2"})),i.appendChild(y("path",{d:"M12 9.8C12 6 15.5 4 17 6.5S15 11.5 14.2 12"})),i.appendChild(y("path",{d:"M14.2 12c3.8 0 5.8 3.5 3.3 5s-5-2-5.5-2.8"})),i.appendChild(y("path",{d:"M12 14.2c0 3.8-3.5 5.8-5 3.3s2-5 2.8-5.5"})),i.appendChild(y("path",{d:"M9.8 12C6 12 4 8.5 6.5 7s5 2 5.5 2.8"})),n.appendChild(i);break}case"auto_split":{let i=r.uid??"a0",o=!!r.isLight,s=o?"#EA580C":"#FB923C",d=o?"#0284C7":"#38BDF8",l=o?"#334155":"#E5E7EB",p=y("defs",{}),b=y("clipPath",{id:`${i}-ca`});b.appendChild(y("polygon",{points:"0,0 21.6,0 0,21.6"}));let c=y("clipPath",{id:`${i}-cb`});c.appendChild(y("polygon",{points:"24,2.4 24,24 2.4,24"}));let h=y("linearGradient",{id:`${i}-sl`,x1:"0%",y1:"100%",x2:"100%",y2:"0%"});h.appendChild(y("stop",{offset:"0%","stop-color":s,"stop-opacity":"0.8"})),h.appendChild(y("stop",{offset:"50%","stop-color":l,"stop-opacity":"0.8"})),h.appendChild(y("stop",{offset:"100%","stop-color":d,"stop-opacity":"0.8"})),p.appendChild(b),p.appendChild(c),p.appendChild(h),n.appendChild(p);let u=y("g",{"clip-path":`url(#${i}-ca)`});u.appendChild(y("path",{d:Qe,fill:s,transform:"translate(-1.6, -0.7)"})),n.appendChild(u);let m=y("g",{"clip-path":`url(#${i}-cb)`}),_=y("g",{transform:"translate(1.4, 0.9)"});et(_,d,"2.05"),m.appendChild(_),n.appendChild(m),n.appendChild(y("line",{x1:"3.4",y1:"20.6",x2:"20.6",y2:"3.4",stroke:`url(#${i}-sl)`,"stroke-width":"1.8","stroke-linecap":"round"}));break}}return n}var tt=`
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

/* Foldable mode popup */
.mode-popup {
  position: absolute;
  bottom: 58px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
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
  background: rgba(251, 146, 60, 0.16);
  color: var(--htc-text);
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
`;var Pt=0,Rt=5e3,Bt=new Set(["heat","cool","auto","dhw","off","error","unavailable"]);function rt(a){return Bt.has(a)?a:"off"}function g(a,e,t){let r=document.createElement(a);return e&&(r.className=e),t!==void 0&&(r.textContent=t),r}var Ee=class extends HTMLElement{root;styleEl;container;liveRegion;uid;_hass;_config;_lastResolved;_lastEntityRefs=new Map;_lastThemeDark;_lastLang;_lastNumFmt;_lastTempUnit;_menuOpen=!1;_confirmMode=null;_confirmTimer=null;_confirmFocused=!1;_errorPopoverOpen=!1;_peekOpen=!1;_lastLiveAnnouncement="";_listenersBound=!1;_onDocPointerDown=e=>{if(!this._menuOpen&&!this._errorPopoverOpen)return;(typeof e.composedPath=="function"?e.composedPath():[]).includes(this.container)||this.closeOverlays(!1)};_onDocKeyDown=e=>{e.key==="Escape"&&(this._menuOpen||this._errorPopoverOpen)&&(e.preventDefault(),this.closeOverlays(!0))};controller;constructor(){super(),this.uid=`htc${++Pt}`,this.root=this.attachShadow({mode:"open"}),this.styleEl=document.createElement("style"),this.styleEl.textContent=tt,this.root.appendChild(this.styleEl),this.container=g("div","card theme-dark bg-soft_fade"),this.root.appendChild(this.container),this.liveRegion=g("div","sr-only"),this.liveRegion.setAttribute("aria-live","polite"),this.liveRegion.setAttribute("aria-atomic","true"),this.root.appendChild(this.liveRegion),this.controller=new ke({onChange:()=>this.render(),onError:()=>this.render(),getHass:()=>this._hass,getDebounceMs:()=>this._config?.debounceMs??700,getTargetSpecForEntity:e=>{if(!this._hass||!this._config)return;let t=this._hass.config?.unit_system?.temperature==="\xB0F"?"\xB0F":"\xB0C",r=e===this._config.dhwClimate;return we(this._hass.states[e],{tempUnit:t,isDhw:r,minOverride:r?void 0:this._config.minTempOverride,maxOverride:r?void 0:this._config.maxTempOverride,stepOverride:r?void 0:this._config.stepOverride,minDeadbandConfig:r?void 0:this._config.minDeadband})}})}static getConfigElement(){return document.createElement("heatpump-thermostat-card-editor")}static getStubConfig(e){return{type:"custom:heatpump-thermostat-card",entity:(e?.states?Object.keys(e.states).find(r=>r.startsWith("climate.")):void 0)??"climate.thermostat",profile:"generic",background_style:"soft_fade"}}getCardSize(){return 5}getGridOptions(){return{columns:6,rows:5,min_columns:4,min_rows:4}}setConfig(e){let t=this._config?.entity,r=this._config?.dhwClimate,n=Xe(e);t&&t!==n.entity&&this.controller.flushEntity(t),r&&r!==n.dhwClimate&&this.controller.flushEntity(r),this._config=n,this._lastEntityRefs.clear(),this.render()}set hass(e){this._hass=e,this._config&&(this.controller.reconcileWithHass(e),this.shouldRenderForHass(e)&&this.render())}get hass(){return this._hass}connectedCallback(){this._listenersBound||(document.addEventListener("pointerdown",this._onDocPointerDown),document.addEventListener("keydown",this._onDocKeyDown),this._listenersBound=!0),this._config&&this._hass&&this.render()}disconnectedCallback(){this._listenersBound&&(document.removeEventListener("pointerdown",this._onDocPointerDown),document.removeEventListener("keydown",this._onDocKeyDown),this._listenersBound=!1),this.clearConfirmTimer(),this.controller.dispose()}shouldRenderForHass(e){if(!this._config)return!1;let t=!1,r=e.themes?.darkMode,n=e.locale?.language,i=e.locale?.number_format,o=e.config?.unit_system?.temperature;(r!==this._lastThemeDark||n!==this._lastLang||i!==this._lastNumFmt||o!==this._lastTempUnit)&&(this._lastThemeDark=r,this._lastLang=n,this._lastNumFmt=i,this._lastTempUnit=o,t=!0);for(let s of this._config.watchedEntities){let d=e.states[s];(!this._lastEntityRefs.has(s)||this._lastEntityRefs.get(s)!==d)&&(this._lastEntityRefs.set(s,d),t=!0)}return t}clearConfirmTimer(){this._confirmTimer!==null&&(clearTimeout(this._confirmTimer),this._confirmTimer=null)}armConfirmTimer(){this.clearConfirmTimer(),this._confirmTimer=setTimeout(()=>{this._confirmTimer=null,!this._confirmFocused&&(this._confirmMode=null,this.render())},Rt)}closeOverlays(e){let t=this._menuOpen;this._menuOpen=!1,this._confirmMode=null,this._confirmFocused=!1,this.clearConfirmTimer(),this._errorPopoverOpen=!1,this.render(),e&&t&&this.container.querySelector(".center-orb")?.focus()}announce(e){e&&e!==this._lastLiveAnnouncement&&(this._lastLiveAnnouncement=e,this.liveRegion.textContent=e)}openMoreInfo(e){this.dispatchEvent(new CustomEvent("hass-more-info",{bubbles:!0,composed:!0,detail:{entityId:e}}))}selectHvacMode(e){if(!(!this._hass||!this._config)){if(this._lastResolved?.roomHvacMode===e){this.closeOverlays(!0);return}if(this._config.confirmModes.has(e)&&this._confirmMode!==e){this._confirmMode=e,this.armConfirmTimer();let t=ge(this._lastResolved?.locale??"en"),r=this.modeLabel(e,t);this.announce(`${t.labels.confirm_prompt} ${r}?`),this.render();return}this._confirmMode=null,this._confirmFocused=!1,this.clearConfirmTimer(),this._menuOpen=!1,this._hass.callService("climate","set_hvac_mode",{entity_id:this._config.entity,hvac_mode:e}).catch(()=>{this.render()}),this.render()}}modeLabel(e,t){let r=t.modes;return Object.prototype.hasOwnProperty.call(r,e)?r[e]:e}modeIcon(e,t){let r=t?"#EA580C":"#FB923C",n=t?"#0284C7":"#38BDF8",i=t?"#64748B":"#9CA3AF";switch(e){case"heat":return{icon:"flame",color:r};case"cool":return{icon:"snow",color:n};case"auto":case"heat_cool":return{icon:"auto_split",color:r};case"off":return{icon:"power",color:i};case"dry":return{icon:"dry",color:n};case"fan_only":return{icon:"fan",color:i};default:return{icon:"flame",color:r}}}computeColors(e){let t=!e.isDark,r=ge(e.locale),n=t?"#EA580C":"#FB923C",i=t?"#C2410C":"rgba(251, 146, 60, 0.86)",o=t?"#0284C7":"#38BDF8",s=t?"#0369A1":"rgba(56, 189, 248, 0.86)",d=t?"#7C3AED":"#C084FC",l=t?"#6D28D9":"rgba(216, 180, 254, 0.88)",p=t?"#DC2626":"#F87171",b=t?"#94A3B8":"#6B7280",c=t?"#0F172A":"#E5E7EB",h=t?"#64748B":"#9CA3AF";if(!e.available)return{tempColor:b,statusColor:h,subColor:h,statusIcon:"power",statusText:r.status.unavailable,fadeClass:"fade-none"};if(e.ringMode==="error")return{tempColor:p,statusColor:p,subColor:p,statusIcon:"alert",statusText:r.status.error,fadeClass:"fade-error"};if(e.activeView==="dhw"){let D=e.actionKind==="dhw";return{tempColor:D?d:c,statusColor:D?t?"#6D28D9":d:h,subColor:l,statusIcon:"drop",statusText:D?r.status.dhw:r.labels.boiler.toUpperCase(),fadeClass:D?"fade-dhw":"fade-none"}}if(e.ringMode==="off")return{tempColor:b,statusColor:b,subColor:h,statusIcon:"power",statusText:r.status.off,fadeClass:"fade-none"};let u=e.defrostActive?"fade-defrost":e.actionKind==="heating"?"fade-heating":e.actionKind==="cooling"?"fade-cooling":e.actionKind==="dhw"?"fade-dhw":"fade-none";if(e.actionKind==="heating")return{tempColor:n,statusColor:t?"#C2410C":n,subColor:i,statusIcon:"flame",statusText:r.status.heating,fadeClass:u};if(e.actionKind==="cooling")return{tempColor:o,statusColor:o,subColor:s,statusIcon:"snow",statusText:r.status.cooling,fadeClass:u};if(e.actionKind==="dhw")return{tempColor:d,statusColor:t?"#6D28D9":d,subColor:l,statusIcon:"drop",statusText:r.status.dhw,fadeClass:u};let m=e.ringMode==="cool"?s:e.ringMode==="auto"?h:i,_=e.ringMode==="cool"?"snow":e.ringMode==="auto"?"auto_split":"flame";return{tempColor:c,statusColor:h,subColor:m,statusIcon:_,statusText:r.status.standby,fadeClass:u}}render(){if(!this._config||!this._hass)return;let t=this.controller.getViewOverride();this.controller.hasActiveInteraction()&&this._lastResolved&&(t=this._lastResolved.activeView);let r=qe(this._hass,this._config,{viewOverride:t});this._lastResolved=r;let n=!r.isDark,i=ge(r.locale),o=this._hass.locale?.number_format,s=this.controller.getEffectiveSetpoints(r.controlledEntityId,r.targetTemp,r.targetLow,r.targetHigh),d=this.controller.getFocusZoom(r.controlledEntityId),l=d!==null,p=l?d:r.currentTemp,b=p!==null?x(p,r.locale,r.activeView==="dhw"&&l?0:1,o):"\u2014",c=this.computeColors(r);this.container.className=["card",r.isDark?"theme-dark":"theme-light",`bg-${this._config.backgroundStyle}`,c.fadeClass].join(" "),this.container.replaceChildren();let h=g("div","card-top"),u=g("div","card-name",r.title),m=g("button","more-btn");m.type="button",m.setAttribute("aria-label",i.aria.more_info),m.appendChild(ae("dots",17,"currentColor")),m.addEventListener("click",()=>{this._config&&this.openMoreInfo(this._config.entity)}),h.append(u,m),this.container.appendChild(h);let _=g("div","dial-stage"),D=Je({uid:this.uid,state:r,effTemp:s.temperature,effLow:s.low,effHigh:s.high,centerDisplay:b,centerColor:c.tempColor,isZoomingTarget:l});this.attachDialPointerHandlers(D,r,s),_.appendChild(D);let R=g("div","sym-top");R.style.color=c.statusColor,R.appendChild(ae(c.statusIcon,12,c.statusColor,{uid:`${this.uid}-st`,isLight:n})),R.appendChild(g("span",void 0,c.statusText)),_.appendChild(R);let F=g("div","sym-bot"),H=g("div","target-line");if(H.style.color=c.subColor,!r.available)H.textContent="";else if(r.ringMode==="error")H.textContent="";else if(r.ringMode==="off")H.textContent=i.labels.off_sub;else if(r.targetSpec.uiKind==="dual"&&s.low!==null&&s.high!==null){let E=n?"#EA580C":"#FB923C",f=n?"#0284C7":"#38BDF8",T=g("span",void 0,`${x(s.low,r.locale,1,o)}\xB0`);T.style.color=E;let w=g("span",void 0," \u2014 "),V=g("span",void 0,`${x(s.high,r.locale,1,o)}\xB0`);V.style.color=f,H.append(T,w,V)}else{let E=r.targetSpec.uiKind==="single_low"?s.low:r.targetSpec.uiKind==="single_high"?s.high:s.temperature??s.low;if(E!==null){let f=r.activeView==="dhw"&&Number.isInteger(E)?0:1;H.textContent=`${i.labels.target} ${x(E,r.locale,f,o)}\xB0`}}if((H.childNodes.length>0||H.textContent)&&F.appendChild(H),r.subBadges.length>0){let E=g("div","badge-row");for(let f of r.subBadges){let w=f.kind==="error"||f.kind==="warning"||f.kind==="protection"?g("button",`sub-badge kind-${f.kind} is-clickable`):g("span",`sub-badge kind-${f.kind}`);w instanceof HTMLButtonElement&&(w.type="button",w.setAttribute("aria-expanded",String(this._errorPopoverOpen)),w.addEventListener("click",O=>{O.stopPropagation(),this._menuOpen=!1,this._errorPopoverOpen=!this._errorPopoverOpen,this.render()}));let V=f.kind==="defrost"?"defrost":"alert";w.appendChild(ae(V,11,"currentColor")),w.appendChild(g("span",void 0,f.label)),E.appendChild(w)}F.appendChild(E)}if(r.ringMode==="error"&&r.error?.title&&F.appendChild(g("div","err-desc",r.error.title)),this.controller.getWriteErrorNotice()&&F.appendChild(g("div","write-notice",i.labels.write_failed)),_.appendChild(F),_.appendChild(this.buildAccessibleSliders(r,s,i,o)),this._menuOpen&&r.availableModes.length>0&&_.appendChild(this.buildModePopup(r,i,n)),this._errorPopoverOpen&&r.error&&_.appendChild(this.buildErrorPopover(r,i,o)),_.appendChild(this.buildControlDock(r,i,n)),this.container.appendChild(_),r.footerItems.length>0||r.peekItems.length>0){let E=g("div","card-footer");if(E.addEventListener("click",()=>{r.peekItems.length>0&&(this._peekOpen=!this._peekOpen,this.render())}),r.footerItems.forEach((f,T)=>{if(T>0&&E.appendChild(g("span","f-sep","\xB7")),f.interactive){let w=g("button","footer-btn");w.type="button",w.title=f.interactive==="toggle_room"?i.labels.peek_room_hint:i.labels.peek_boiler_hint,f.label&&w.appendChild(g("span",void 0,f.label)),w.appendChild(g("span","f-strong",f.value)),w.addEventListener("click",V=>{V.stopPropagation(),f.interactive==="toggle_room"?this.controller.setViewOverride("room"):f.interactive==="toggle_boiler"&&this.controller.setViewOverride("dhw")}),E.appendChild(w)}else{let w=g("span","footer-chip");f.label?(w.appendChild(g("span",void 0,f.label)),w.appendChild(g("span","f-strong",f.value))):w.appendChild(g("span",void 0,f.value)),E.appendChild(w)}}),this.container.appendChild(E),this._peekOpen&&r.peekItems.length>0){let f=g("div","peek-panel");for(let T of r.peekItems){let w=g("div","peek-cell");w.appendChild(g("span","peek-lbl",T.label)),w.appendChild(g("span","peek-val",T.value)),f.appendChild(w)}this.container.appendChild(f)}}r.error&&this.announce(`${r.title}: ${i.badges.code_prefix} ${r.error.code} ${r.error.title}`)}buildAccessibleSliders(e,t,r,n){let i=g("div","sr-sliders"),o=e.controlledEntityId;if(!o||!e.targetSpec.writable)return i;let s=(d,l,p,b,c,h)=>{if(!h||p===null)return;let u=g("div");u.setAttribute("role","slider"),u.setAttribute("tabindex","0"),u.setAttribute("aria-label",l),u.setAttribute("aria-valuemin",String(b)),u.setAttribute("aria-valuemax",String(c)),u.setAttribute("aria-valuenow",String(p)),u.setAttribute("aria-valuetext",`${x(p,e.locale,1,n)} ${e.tempUnit}`),u.addEventListener("keydown",m=>{let _=!0;m.key==="ArrowUp"||m.key==="ArrowRight"?this.controller.stepSetpoint(o,e.targetSpec,d,{delta:e.targetSpec.step}):m.key==="ArrowDown"||m.key==="ArrowLeft"?this.controller.stepSetpoint(o,e.targetSpec,d,{delta:-e.targetSpec.step}):m.key==="Home"?this.controller.stepSetpoint(o,e.targetSpec,d,{absolute:b}):m.key==="End"?this.controller.stepSetpoint(o,e.targetSpec,d,{absolute:c}):_=!1,_&&m.preventDefault()}),i.appendChild(u)};return e.targetSpec.uiKind==="dual"?(s("low",r.aria.slider_heat,t.low,e.targetSpec.lowBounds?.[0]??e.targetSpec.min,e.targetSpec.lowBounds?.[1]??e.targetSpec.max,e.targetSpec.canEditLow),s("high",r.aria.slider_cool,t.high,e.targetSpec.highBounds?.[0]??e.targetSpec.min,e.targetSpec.highBounds?.[1]??e.targetSpec.max,e.targetSpec.canEditHigh)):e.targetSpec.uiKind==="single_low"?s("low",r.aria.slider_heat,t.low,e.targetSpec.lowBounds?.[0]??e.targetSpec.min,e.targetSpec.lowBounds?.[1]??e.targetSpec.max,e.targetSpec.canEditLow):e.targetSpec.uiKind==="single_high"?s("high",r.aria.slider_cool,t.high,e.targetSpec.highBounds?.[0]??e.targetSpec.min,e.targetSpec.highBounds?.[1]??e.targetSpec.max,e.targetSpec.canEditHigh):e.targetSpec.uiKind==="single"&&s("temperature",e.activeView==="dhw"?r.aria.slider_boiler:r.aria.slider_temp,t.temperature,e.targetSpec.min,e.targetSpec.max,!0),i}buildControlDock(e,t,r){let n=g("div","ctrl-row"),i=g("div","dock"),o=e.controlledEntityId,s=rt(e.ringMode),d=rt(e.ringMode==="dhw"?"dhw":e.ringMode),l=g("button",`center-orb orb-${d}`);l.type="button",l.setAttribute("aria-label",t.aria.mode_menu),l.setAttribute("aria-haspopup","menu"),l.setAttribute("aria-expanded",String(this._menuOpen));let p=g("span","orb-inner"),b=e.ringMode==="error"?{icon:"alert",color:r?"#DC2626":"#F87171"}:e.activeView==="dhw"?{icon:"drop",color:r?"#7C3AED":"#C084FC"}:this.modeIcon(e.roomHvacMode,r);if(p.appendChild(ae(b.icon,21,b.color,{uid:`${this.uid}-orb`,isLight:r})),l.appendChild(p),l.addEventListener("click",c=>{c.stopPropagation(),e.availableModes.length!==0&&(this._errorPopoverOpen=!1,this._menuOpen=!this._menuOpen,this._menuOpen||(this._confirmMode=null,this.clearConfirmTimer()),this.render())}),e.targetSpec.uiKind==="dual"){let c=g("div","wing-split wing-left tone-heat"),h=g("button","split-half");h.type="button",h.disabled=!o||!e.targetSpec.canEditLow,h.setAttribute("aria-label",t.aria.decrease_heat),h.appendChild(ae("minus",15,"currentColor")),h.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,"low",{delta:-e.targetSpec.step})});let u=g("div","split-div");u.style.background=r?"rgba(234, 88, 12, 0.25)":"rgba(251, 146, 60, 0.28)";let m=g("button","split-half");m.type="button",m.disabled=!o||!e.targetSpec.canEditLow,m.setAttribute("aria-label",t.aria.increase_heat),m.appendChild(ae("plus",15,"currentColor")),m.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,"low",{delta:e.targetSpec.step})}),c.append(h,u,m);let _=g("div","wing-split wing-right tone-cool"),D=g("button","split-half");D.type="button",D.disabled=!o||!e.targetSpec.canEditHigh,D.setAttribute("aria-label",t.aria.decrease_cool),D.appendChild(ae("minus",15,"currentColor")),D.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,"high",{delta:-e.targetSpec.step})});let R=g("div","split-div");R.style.background=r?"rgba(2, 132, 199, 0.25)":"rgba(56, 189, 248, 0.28)";let F=g("button","split-half");F.type="button",F.disabled=!o||!e.targetSpec.canEditHigh,F.setAttribute("aria-label",t.aria.increase_cool),F.appendChild(ae("plus",15,"currentColor")),F.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,"high",{delta:e.targetSpec.step})}),_.append(D,R,F),i.append(c,l,_)}else{let c=e.targetSpec.uiKind==="single_low"?"low":e.targetSpec.uiKind==="single_high"?"high":"temperature",h=!!(o&&e.targetSpec.writable),u=e.activeView==="dhw"?t.aria.decrease_boiler:c==="low"?t.aria.decrease_heat:c==="high"?t.aria.decrease_cool:t.aria.decrease_temp,m=e.activeView==="dhw"?t.aria.increase_boiler:c==="low"?t.aria.increase_heat:c==="high"?t.aria.increase_cool:t.aria.increase_temp,_=g("button",`wing wing-left tone-${s}`);_.type="button",_.disabled=!h,_.setAttribute("aria-label",u),_.appendChild(ae("minus",17,"currentColor")),_.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,c,{delta:-e.targetSpec.step})});let D=g("button",`wing wing-right tone-${s}`);D.type="button",D.disabled=!h,D.setAttribute("aria-label",m),D.appendChild(ae("plus",17,"currentColor")),D.addEventListener("click",()=>{o&&this.controller.stepSetpoint(o,e.targetSpec,c,{delta:e.targetSpec.step})}),i.append(_,l,D)}return n.appendChild(i),n}buildModePopup(e,t,r){let n=g("div","mode-popup");return n.setAttribute("role","menu"),e.availableModes.forEach((i,o)=>{let s=e.roomHvacMode===i,d=this._confirmMode===i,l=g("button",`pop-item${s?" is-active":""}${d?" is-confirm":""}`);l.type="button",l.setAttribute("role","menuitemradio"),l.setAttribute("aria-checked",String(s));let p=this.modeIcon(i,r);l.appendChild(ae(p.icon,14,p.color,{uid:`${this.uid}-m${o}`,isLight:r}));let b=this.modeLabel(i,t);l.appendChild(g("span",void 0,d?`${t.labels.confirm_prompt} ${b}?`:b)),l.addEventListener("click",c=>{c.stopPropagation(),this.selectHvacMode(i)}),l.addEventListener("focus",()=>{this._confirmMode===i&&(this._confirmFocused=!0)}),l.addEventListener("blur",()=>{this._confirmMode===i&&(this._confirmFocused=!1,this.armConfirmTimer())}),n.appendChild(l)}),n}buildErrorPopover(e,t,r){let n=g("div","error-popover");n.setAttribute("role","dialog"),n.setAttribute("aria-label",t.labels.error_details);let i=g("div","err-pop-head");i.appendChild(g("div","err-pop-title",`${t.badges.code_prefix} ${e.error.code} \u2014 ${e.error.title}`));let o=g("button","err-pop-close",t.labels.close);o.type="button",o.addEventListener("click",d=>{d.stopPropagation(),this.closeOverlays(!1)}),i.appendChild(o),n.appendChild(i),e.error.cause&&n.appendChild(g("div","err-pop-body",e.error.cause));let s=[];return e.waterPressureBar!==null&&s.push(`${t.labels.pressure}: ${x(e.waterPressureBar,e.locale,2,r)} bar`),e.flowRate!==null&&s.push(`${t.labels.flow}: ${x(e.flowRate,e.locale,1,r)} L/min`),s.length>0&&n.appendChild(g("div","err-pop-meta",s.join(" \xB7 "))),n}attachDialPointerHandlers(e,t,r){let n=t.controlledEntityId;if(!n||!t.targetSpec.writable)return;let i=o=>{let s=e.getBoundingClientRect();return s.width<=0||s.height<=0?null:{x:(o.clientX-s.left)/s.width*320,y:(o.clientY-s.top)/s.height*310}};e.addEventListener("pointerdown",o=>{let d=o.target?.getAttribute?.("data-handle");if(o.pointerType==="touch"&&!d)return;let l=i(o);if(!l)return;let{value:p,radius:b}=Pe(l.x,l.y,t.targetSpec.min,t.targetSpec.max);if(!d&&(b<84||b>144))return;let c=d;if(!c)if(t.targetSpec.uiKind==="dual"&&r.low!==null&&r.high!==null){let u=Math.abs(p-r.low),m=Math.abs(p-r.high);u<=m&&t.targetSpec.canEditLow?c="low":t.targetSpec.canEditHigh?c="high":t.targetSpec.canEditLow&&(c="low")}else t.targetSpec.uiKind==="single_low"?c="low":t.targetSpec.uiKind==="single_high"?c="high":t.targetSpec.uiKind==="single"&&(c="temperature");if(!c)return;let h=c==="low"?r.low:c==="high"?r.high:r.temperature;if(h!==null&&this.controller.startDrag(o.pointerId,n,t.targetSpec,c,h)){if(typeof e.setPointerCapture=="function")try{e.setPointerCapture(o.pointerId)}catch{}d||this.controller.updateDrag(o.pointerId,p,t.targetSpec),o.preventDefault()}}),e.addEventListener("pointermove",o=>{let s=this.controller.getDragDraft();if(!s||s.pointerId!==o.pointerId)return;let d=i(o);if(!d)return;let{value:l}=Pe(d.x,d.y,s.scaleMin,s.scaleMax);this.controller.updateDrag(o.pointerId,l,t.targetSpec)}),e.addEventListener("pointerup",o=>{let s=this.controller.getDragDraft();if(!(!s||s.pointerId!==o.pointerId)){if(typeof e.releasePointerCapture=="function")try{e.releasePointerCapture(o.pointerId)}catch{}this.controller.endDrag(o.pointerId)}}),e.addEventListener("pointercancel",o=>{let s=this.controller.getDragDraft();!s||s.pointerId!==o.pointerId||this.controller.cancelDrag(o.pointerId)})}};var xe="heatpump-thermostat-card",nt="heatpump-thermostat-card-editor";customElements.get(xe)||customElements.define(xe,Ee);customElements.get(nt)||customElements.define(nt,ve);window.customCards=window.customCards??[];window.customCards.some(a=>a.type===xe)||window.customCards.push({type:xe,name:"Heatpump Thermostat Card",description:"Nest-inspired segmented precision thermostat card for heat pumps with DHW, frosted Defrost, Auto dual-range, and Daikin P1P2 error decoding.",preview:!0});var Ot="0.1.0";console.info(`%c HEATPUMP-THERMOSTAT-CARD %c v${Ot} `,"color:#fff;background:#EA580C;font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px","color:#F3F4F6;background:#1C1D21;font-weight:600;padding:2px 6px;border-radius:0 4px 4px 0");export{Ee as HeatpumpThermostatCard,ve as HeatpumpThermostatCardEditor,Me as decodeP1P2Error,Ce as lookupDaikinError,Ge as mapSeverityByte,_e as parseP1P2Byte,He as parsePreDecodedError};
