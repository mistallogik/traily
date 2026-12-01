const assetProfiles = {
 'AST-001':['AeroCare Medical','AC-5','3','Oxygen delivery','Up to 5 L/min','Electrical supply','230 V AC','Mobility','Four casters'],
 'AST-002':['RenalFlow Systems','RF-400','5','Treatment mode','Hemodialysis','Display','12-inch touchscreen','Water connection','Reverse osmosis feed'],
 'AST-003':['Gridwell Power','GP-150','5','Standby rating','150 kVA','Fuel','Diesel','Output','400 V, three-phase'],
 'AST-004':['ClearWave Imaging','CW-80','3','Imaging modes','B-mode, M-mode and Doppler','Transducers','Curved and linear','Display','19-inch colour monitor'],
 'AST-005':['LabNorth Diagnostics','LN-H3','3','Differential','3-part','Sample type','Whole blood','Throughput','60 samples/hr'],
 'AST-006':['Sunfield Energy','SF-12','5','Rated output','12 kW','System type','Hybrid inverter','Battery bus','48 V DC'],
 'AST-007':['Meridian Clinical','MC-V200','3','Pump type','Volumetric infusion','Flow range','0.1–999 mL/hr','Backup power','Rechargeable battery'],
 'AST-008':['PolarMed Storage','PM-360','3','Temperature band','2–8 °C','Cabinet volume','360 L','Monitoring','Digital temperature logger'],
 'AST-009':['AeroCare Medical','AC-S2','3','Collection','Two 2 L canisters','Vacuum source','Electric','Mobility','Carry handle'],
 'AST-010':['Vista Patient Care','VP-BP20','3','Measurement','Oscillometric','Cuff','Adult, 22–42 cm','Power','Battery or DC adapter'],
 'AST-011':['AeroCare Medical','AC-V12','3','Ventilation modes','Pressure and volume control','Power','Mains and battery','Use case','In-facility transport'],
 'AST-012':['Vista Patient Care','VP-M12','3','Parameters','ECG, SpO₂, NIBP and respiration','Display','12-inch colour monitor','Mount','Bedside rail'],
 'AST-013':['SterilWorks','SW-24','3','Chamber volume','24 L','Cycle types','Wrapped and unwrapped loads','Chamber','Stainless steel'],
 'AST-014':['Meridian Clinical','MC-D200','3','Waveform','Biphasic','Energy range','Up to 200 J','Power','Rechargeable battery'],
 'AST-015':['LabNorth Diagnostics','LN-C12','3','Rotor capacity','12 tubes','Maximum speed','5,000 rpm','Safety','Lid interlock'],
 'AST-016':['PolarMed Storage','PM-V120','3','Temperature band','2–8 °C','Cabinet volume','120 L','Monitoring','Min/max logger'],
 'AST-017':['ClearWave Imaging','CW-X60','5','Detector','Digital flat panel','Generator output','60 kW','Image exchange','DICOM'],
 'AST-018':['Vista Patient Care','VP-MB3','4','Adjustments','Height, backrest and tilt','Safe working load','230 kg','Controls','Wired hand control'],
 'AST-019':['Gridwell Utilities','GU-P45','5','Pump type','Horizontal centrifugal','Motor output','4.5 kW','Installation','Fixed plant-room mounting'],
 'AST-020':['Meridian Clinical','MC-S60','3','Syringe sizes','5–60 mL','Display','Colour LCD','Power','Mains and battery'],
 'AST-021':['AeroCare Medical','AC-DS1','3','System','Single-chair suction','Collection','Removable canister','Installation','Mobile floor unit'],
 'AST-022':['Vista Patient Care','VP-C5','4','Storage','Five lockable drawers','Frame','Powder-coated steel','Casters','Four with two brakes'],
 'AST-023':['Gridwell Utilities','GU-DP5','3','Measurement','Differential air pressure','Mount','Wall-mounted','Alert','Local audible and visual alarm'],
 'AST-024':['LabNorth Diagnostics','LN-SP2','3','Measurements','FEV₁, FVC and PEF','Sensor','Flow transducer','Connectivity','USB']
};

const assetPhotoViews = [['Equipment','Equipment view','front'],['Details','Component detail','detail']];

function assetProfile(a) {
 const [manufacturer='',model='',years='',...technical]=assetProfiles[a.id]||[];
 const specs=[];
 for(let i=0;i<technical.length;i+=2)specs.push([technical[i],technical[i+1]]);
 const expiry=years?new Date(a.commissioned):null;
 if(expiry)expiry.setUTCFullYear(expiry.getUTCFullYear()+Number(years));
 const photos=manufacturer?assetPhotoViews.map(([category,label,suffix])=>({
  category,label,src:'/assets/'+a.id.toLowerCase()+'-'+suffix+'.jpg'
 })):[];
 return {manufacturer,model,serial:model?'DEMO-'+a.id+'-'+model:'',years,expiry,photos,specs};
}
