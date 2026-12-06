/* ======================================================================
   Striv school colors: { ABBREVIATION: [color1, color2] } (hex, no #).
   From striv.tv's schoolColors list. Used for the school-color accents
   (channel page logo ring + glow, dashboard welcome name).
   Use StrivColors.accent(abbr) to get a color that reads well on the
   light page background, or null if the school has no real colors.
   ====================================================================== */
window.STRIV_SCHOOL_COLORS = {
"AC":["ff0000","0000ff"],"ADI":["ff0000","1c1c1c"],"AHIA":["0000ff","ff0000"],"AIN":["ff0000","ffffff"],
"AKIA":["ff0000","ffffff"],"ACS":["0000ff","ffbf00"],"ALL":["0000ff","ffffff"],"ALMA":["ff0000","ffffff"],
"AMH":["960000","808080"],"AM":["ff0000","ffffff"],"ANLI":["ffbf00","1c1c1c"],"AQC":["ffbf00","1c1c1c"],
"ARAP":["0000ff","ffffff"],"ALC":["ff0000","1c1c1c"],"ARC":["1d416e","d7a02a"],"ARCH":["008021","ffbf00"],
"AR":["660000","ffffff"],"ACPS":["0000ff","ff0000"],"AGPS":["0000ff","ffffff"],"ATIA":["ffbf00","808080"],
"AUB":["ff0000","ffffff"],"AUR":["ff0000","ffffff"],"AX":["9500ff","ffffff"],"BBIA":["001166","ff0000"],
"BR":["001166","ffffff"],"BCPS":["80bfff","ffffff"],"BAT":["9500ff","ffbf00"],"BAY":["ff5e00","1c1c1c"],
"BEAT":["ff5e00","1c1c1c"],"BE":["9500ff","808080"],"BW":["9500ff","ffbf00"],"BNCO":["9500ff","ffbf00"],
"BEN":["0000ff","ffffff"],"BERT":["0000ff","ffffff"],"bhia":["023873","978540"],"BNHS":["960000","ffbf00"],
"bwma":["670100","d6d6d6"],"BCS":["9500ff","ffffff"],"BFCS":["0000ff","ffffff"],"BHCS":["0000ff","ffffff"],
"BRSB":["0000ff","1c1c1c"],"BF":["013399","ffffff"],"BC":["ff0000","ffffff"],"BCNE":["001166","808080"],
"BOYS":["0000ff","ffffff"],"BPS":["ff0000","1c1c1c"],"BRID":["9500ff","ffbf00"],"BBPS":["ff0000","ffffff"],
"BDPS":["660000","808080"],"BDS":["660000","808080"],"BRCO":["660000","ffbf00"],"BV":["660000","000000"],
"BUR":["9500ff","ffffff"],"CDL":["000000","000000"],"CAM":["ff5e00","1c1c1c"],"CKIA":["ff0000","ffbf00"],
"CASS":["ffff00","1c1c1c"],"ALHS":["ff0000","001166"],"CCV":["960000","001166"],"CBPS":["80bfff","ff0000"],
"CENT":["0000ff","ffffff"],"CC":["008021","ffbf00"],"CVPS":["001166","808080"],"CEN":["660000","ffffff"],
"CHAD":["960000","1c1c1c"],"CWC":["ff5e00","ffffff"],"CWCE":["ff5e00","ffffff"],"CCS":["ff5e00","1c1c1c"],
"CLT":["000000","000000"],"CHKS":["808080","000000"],"CHIP":["178da3","f72222"],"CLAR":["660000","1c1c1c"],
"CL":["ff0000","0000ff"],"CLNE":["ff0000","000000"],"CK":["ff5e00","1c1c1c"],"CVA":["0000ff","ffffff"],
"CMSD":["025e2f","ffbf00"],"COL":["660000","ffffff"],"COLV":["0000ff","808080"],"CS":["008021","ffffff"],
"CPS":["660000","ffbf00"],"CORN":["0000ff","808080"],"CSBS":["890619","2a2390"],"CSTB":["0433ff","ffffff"],
"COZ":["ff0000","1c1c1c"],"CRAW":["ff5e00","1c1c1c"],"CREE":["025e2f","ffffff"],"CB":["ff0000","1c1c1c"],
"CREI":["0000ff","ffffff"],"CRIA":["ff0000","1c1c1c"],"CRET":["ff0000","0000ff"],"CROF":["660000","ffffff"],
"CCC":["001166","808080"],"DCGM":["ff0000","808080"],"DC":["ff0000","1c1c1c"],"DNIA":["9500ff","ffbf00"],
"DESH":["9500ff","ffbf00"],"DO":["ff5e00","1c1c1c"],"DT":["ff0000","1c1c1c"],"DOR":["ff5e00","1c1c1c"],
"DCW":["ff0000","1c1c1c"],"DGWY":["001166","ff0000"],"DRCP":["d01f31","fcfdff"],"DCS":["660000","ffbf00"],
"EB":["660000","ffbf00"],"EMIA":["025e2f","808080"],"EDGE":["000000","ff5e00"],"ELBA":["9500ff","ffbf00"],
"EPPJ":["ff0000","1c1c1c"],"ELK":["ff0000","ffffff"],"ELKN":["80bfff","1c1c1c"],"ELKS":["001166","b1a87c"],
"EVS":["008021","ffffff"],"ELM":["0000ff","ffbf00"],"ELM-M":["808080","1c1c1c"],"ELW":["660000","ffffff"],
"EH":["9500ff","ffbf00"],"EF":["1c1c1c","ffffff"],"EWIN":["ff5e00","1c1c1c"],"EM":["0000ff","ffffff"],
"EMF":["1c1c1c","808080"],"FPS":["960000","ffbf00"],"FCPS":["ff5e00","1c1c1c"],"FCSH":["008021","ffffff"],
"FEMF":["9500ff","808080"],"FC":["9500ff","808080"],"FCCS":["ff5e00","1c1c1c"],"FMOR":["660000","1c1c1c"],
"FRAN":["ff0000","ffffff"],"FRCO":["001166","ffff00"],"FREE":["001166","80bfff"],"FREM":["ffbf00","1c1c1c"],
"FRML":["ffbf00","000000"],"FRI":["ff0000","ffffff"],"FULL":["660000","ffffff"],"FUS":["000000","00823a"],
"GARD":["9500ff","808080"],"GER":["0000ff","ffbf00"],"GIBB":["0000ff","ffffff"],"GILT":["ff5e00","1c1c1c"],
"GLEN":["b1a87c","1c1c1c"],"GMC":["000000","000000"],"GDLD":["1c1c1c","ffff00"],"GR":["0000ff","ff5e00"],
"GOTH":["660000","ffffff"],"GICC":["80bfff","001166"],"GIPS":["9500ff","ffbf00"],"GILH":["001166","ffbf00"],
"GINW":["b1a87c","1c1c1c"],"GRTE":["ffbf00","1c1c1c"],"GRET":["008021","ffbf00"],"GRIS":["ff5e00","000000"],
"GACC":["0000ff","ffffff"],"HHNE":["000000","808080"],"HAC":["9500ff","ff0000"],"HALS":["002366","ffffff"],
"HAMP":["9500ff","ffbf00"],"HCIA":["ff0000","000000"],"HN":["ff0000","ffffff"],"HCC":["ff0000","ffffff"],
"HCU":["ff0000","ffffff"],"HSC":["0000ff","ffffff"],"HPS":["ff5e00","1c1c1c"],"HAYS":["ff0000","ffffff"],
"HSPS":["008021","ffbf00"],"HC":["001166","ffff00"],"HCS":["660000","ffffff"],"HLHS":["ff0000","001166"],
"HEM":["ff0000","ffffff"],"HER":["0000ff","ffffff"],"HESS":["000000","000000"],"HHC":["1c1c1c","646464"],
"HILI":["ff0000","000000"],"HPC":["0000ff","ff0000"],"H91C":["9500ff","9500ff"],"HWY":["9500ff","808080"],
"HILL":["000000","000000"],"HCF":["9500ff","808080"],"HOLD":["9500ff","b1a87c"],"HOM":["ff0000","1c1c1c"],
"HD":["025e2f","ffffff"],"HTRS":["001166","808080"],"HLHF":["ff0000","ffffff"],"HSF":["0000ff","ffffff"],
"HPTN":["669bc7","e9a51e"],"HYAN":["0000ff","ffffff"],"hyu":["000000","000000"],"IKMM":["025e2f","ffffff"],
"ICSD":["9500ff","ffbf00"],"JB":["ff0000","ffffff"],"JCC":["ff0000","b1a87c"],"KCHS":["008021","ffbf00"],
"KHS":["0000ff","ffbf00"],"KEN":["0000ff","ffffff"],"KIM":["ff0000","ffffff"],"KLTX":["0000ff","ffff00"],
"LARN":["000000","000000"],"LCCS":["ff5e00","1c1c1c"],"LN":["1c1c1c","ffffff"],"LEES":["002965","a5a5a5"],
"LMIA":["ff0000","ffffff"],"LCT":["001166","ffffff"],"LEW":["660000","ffffff"],"LEX":["ff5e00","1c1c1c"],
"LEY":["960000","ffbf00"],"LC":["0000ff","ffffff"],"LE":["0000ff","ffffff"],"LH":["ff0000","1c1c1c"],
"LL":["0000ff","ffbf00"],"LNE":["1c1c1c","ffffff"],"LNS":["001166","960000"],"LNW":["9500ff","808080"],
"PIUS":["008021","ffbf00"],"LSE":["ffbf00","1c1c1c"],"LSW":["025e2f","808080"],"LOIA":["9500ff","ffff00"],
"LVPS":["0000ff","ffbf00"],"LOOM":["008021","ffffff"],"LOU":["9500ff","ffbf00"],"LOUP":["ff0000","1c1c1c"],
"LOUR":["0000ff","ffffff"],"llcfa":["dd0032","ffffff"],"LHN":["0000ff","1c1c1c"],"LDNE":["660000","ffbf00"],
"MAD":["ff0000","808080"],"MALC":["0000ff","ffffff"],"MAX":["ff5e00","1c1c1c"],"MHC":["008021","1c1c1c"],
"MCK":["ff0000","ffffff"],"MCJ":["ffff00","1c1c1c"],"MPCS":["ff0000","1c1c1c"],"MEAD":["ff0000","ffffff"],
"MV":["ff0000","0000ff"],"MPS":["ff0000","ffffff"],"MDLD":["fce94f","000000"],"MIL":["9500ff","ffffff"],
"MN":["0000ff","808080"],"MS":["ff0000","ffffff"],"MW":["025e2f","1c1c1c"],"MIN":["ff0000","1c1c1c"],
"MIND":["9500ff","ffffff"],"MIT":["ff5e00","1c1c1c"],"MORR":["0000ff","ffbf00"],"MMB":["ff0000","ffffff"],
"MZP":["001166","80bfff"],"MULL":["ffff00","1c1c1c"],"NC":["001166","80bfff"],"NCPS":["9500ff","ffbf00"],
"NL":["0000ff","ffff00"],"NO":["660000","ffffff"],"NEN":["1c1c1c","ffffff"],"NG":["0000ff","ffffff"],
"NGSE":["0a045d","7d161a"],"NICK":["000000","000000"],"NV":["0000ff","808080"],"NCK":["ff0000","ffffff"],
"NOR":["800000","ffffff"],"NSD":["ff0000","0000ff"],"NBC":["ff5e00","1c1c1c"],"NCEN":["0000ff","1c1c1c"],
"NVKS":["278615","d1d2d4"],"NPPS":["0000ff","ffbf00"],"NPSP":["008021","ffbf00"],"NORT":["0000ff","ffff00"],
"NWIA":["9500ff","ffffff"],"OCK":["ff5e00","ffffff"],"OGA":["ff5e00","1c1c1c"],"ONKS":["960000","001166"],
"OSKS":["0000ff","ffffff"],"OB":["008021","ffffff"],"OBT":["001166","ffbf00"],"OBHS":["025e2f","b1a87c"],
"BURK":["b1a87c","1c1c1c"],"OC":["9500ff","ffffff"],"OCA":["001166","b1a87c"],"CON":["001166","ffffff"],
"ODA":["ff0000","1c1c1c"],"OGC":["ff5e00","0000ff"],"OM":["0000ff","ffffff"],"MERC":["0000ff","ffbf00"],
"ON":["0000ff","ffbf00"],"ONW":["960000","ffbf00"],"ORC":["960000","ffbf00"],"SKUT":["008021","808080"],
"OS":["ff0000","ffffff"],"OWS":["ff0000","1c1c1c"],"ONE":["0000ff","ffffff"],"ORD":["ff0000","ffffff"],
"OHPS":["3853a4","f15a27"],"OSC":["ff5e00","1c1c1c"],"OCS":["1c1c1c","ff5e00"],"OVR":["0000ff","ffffff"],
"PPS":["ff5e00","1c1c1c"],"PAL":["ff0000","0000ff"],"PLV":["660000","ffbf00"],"PLVS":["0000ff","808080"],
"PCS":["960000","0000ff"],"PAW":["ff0000","1c1c1c"],"PAX":["001166","ffbf00"],"phmo":["22199a","d70f0f"],
"PEND":["ff0000","ffffff"],"PERK":["ff0000","1c1c1c"],"PIER":["0000ff","ffffff"],"PBWY":["9500ff","ffbf00"],
"PVPS":["ff0000","ffffff"],"PLAT":["ff0000","ffffff"],"PMCS":["0000ff","ffffff"],"PLEA":["ff0000","ffffff"],
"PC":["960000","1c1c1c"],"PON":["0000ff","ffffff"],"PD":["960000","808080"],"RAL":["ff0000","80bfff"],
"RAND":["ff0000","ffffff"],"RAV":["0000ff","ffffff"],"RMC":["001166","ffbf00"],"rsl":["243874","e6b723"],
"RCCS":["ff0000","ffbf00"],"ROT":["ff5e00","1c1c1c"],"RRCO":["140b45","7baed5"],"RC":["0000ff","ffbf00"],
"RSIA":["1c1c1c","ffbf00"],"SH":["001166","b1a87c"],"STAL":["ffbf00","008021"],"SA":["ffbf00","008021"],
"ST":["025e2f","ffffff"],"SHVY":["660000","1c1c1c"],"SCPS":["ff0000","ffffff"],"SANT":["0000ff","ffbf00"],
"SW":["008021","ffffff"],"SCOT":["ff0000","ffffff"],"SS":["ff0000","1c1c1c"],"SEDG":["9500ff","808080"],
"SBL":["ff5e00","1c1c1c"],"SEW":["0000ff","ffff00"],"SRC":["1c1c1c","ffff00"],"SHEL":["0000ff","ffffff"],
"SHIA":["660000","ffffff"],"SID":["ff0000","ffffff"],"SILV":["660000","808080"],"SCN":["ff0000","001166"],
"SCW":["325838","fefefe"],"SCS":["9500ff","ffbf00"],"SMKY":["000000","000000"],"SOS":["942192","000000"],
"SCWY":["0000ff","ffffff"],"SSD":["ff0000","ffffff"],"SV":["9500ff","808080"],"SLPS":["0000ff","808080"],
"so":["f07828","000000"],"SPPS":["0000ff","ffffff"],"SSC":["ff0000","ffffff"],"SWPS":["001166","80bfff"],
"SPAL":["008021","ffbf00"],"SEHS":["660000","ffffff"],"SFKS":["008021","ffff00"],"STJN":["000000","000000"],
"SMS":["ff0000","ffffff"],"PAUL":["0000ff","ffbf00"],"STB":["293d46","53a9d4"],"STIA":["9500ff","808080"],
"STAN":["ff5e00","1c1c1c"],"STAP":["ff0000","ffffff"],"STR":["ff5e00","1c1c1c"],"STER":["660000","ffbf00"],
"STU":["660000","ffffff"],"SUML":["89cff0","000000"],"SEM":["9500ff","ffbf00"],"SCA":["921a17","0a0b06"],
"SUP":["ff0000","ffffff"],"SUTH":["ff0000","ffffff"],"SUTT":["ff0000","ffffff"],"SDA":["008021","ffffff"],
"TCTH":["100c67","c70504"],"TH":["9500ff","ffbf00"],"TC":["1c1c1c","ffbf00"],"TJ":["ff5e00","1c1c1c"],
"TRKS":["063176","a0a9bb"],"TCSD":["0000ff","ffbf00"],"TORR":["ffbf00","660000"],"TOUR":["000000","000000"],
"TREY":["660000","ffffff"],"TRI":["000000","000000"],"TCIA":["ffbf00","1c1c1c"],"TCNE":["80bfff","808080"],
"TCPS":["0000ff","ffbf00"],"TL":["660000","1c1c1c"],"TLP":["660000","1c1c1c"],"TRT":["0000ff","808080"],
"UMO":["ff0000","ffbf00"],"UNWD":["0000ff","ffffff"],"UBIA":["001166","ff0000"],"UBC":["001bb7","ffffff"],
"VAL":["ff0000","ffffff"],"WACO":["80bfff","ffffff"],"WAH":["0000ff","ffff00"],"WAKE":["660000","ffffff"],
"WALL":["0000ff","ffffff"],"WALT":["0000ff","ff5e00"],"WA":["000000","f4930b"],"W-P":["ff0000","ffffff"],
"WAUS":["9500ff","ffbf00"],"WAVE":["660000","ffffff"],"WAY":["0000ff","ffffff"],"WEEP":["ff0000","ffffff"],
"WBPS":["001166","808080"],"WHPS":["0000ff","ffbf00"],"WMSP":["025e2f","ffffff"],"WP-B":["ff0000","ffffff"],
"WSVW":["ad3e00","00c7fc"],"WWIA":["0000ff","ffbf00"],"WHWY":["0000ff","ffbf00"],"W-C":["008021","ffffff"],
"WH":["1c1c1c","80bfff"],"WINN":["0000ff","ffffff"],"WNSD":["9500ff","ffbf00"],"WSPS":["ff0000","ffffff"],
"WCSD":["000000","ffff00"],"WISP":["008021","ffffff"],"WBIA":["ffbf00","ffffff"],"WCIA":["0000ff","ffffff"],
"WOOD":["9500ff","ffffff"],"WRCO":["9500ff","808080"],"YNOT":["0000ff","ffffff"],"YORK":["001166","b1a87c"],
"YUMA":["ef2929","ffffff"],"UTME":["ff0000","1c1c1c"],"UTAN":["ff0000","ffffff"]
};

/* Channel page address -> school abbreviation, for schools whose page name
   doesn't match the school list exactly. Others are matched automatically. */
window.STRIV_CHANNEL_ABBR = {
  "alma": "ALMA", "arlington": "AR", "bergan": "ARCH", "broken-bow": "BBPS", "columbus": "COL",
  "crete": "CRET", "elmwood-murdock": "ELM-M", "emf": "EMF", "freeman": "FREE", "gibbon": "GIBB",
  "heartland": "HCS", "jcc": "JCC", "kearney": "KHS", "lakeview": "COLV", "lincoln-christian": "LC",
  "mccool-junction": "MCJ", "milford": "MIL", "northwest": "GINW", "omaha-central": "OC",
  "omaha-north": "ON", "osceola": "OSC", "silver-lake": "SILV", "sutton": "SUTT", "waverly": "WAVE"
};

/* Channel page address -> its Dacast live stream IDs (the last part of each player address).
   The home page's Live now checks these to see which schools are streaming. */
window.STRIV_CHANNEL_STREAMS = {
  "alma": ["32ce488e-f037-4a78-80ff-5f2ef4477b8b", "b14ef943-6fbb-abb9-c0a4-9dac04f8ae7d"],
  "arlington": ["1590767c-bdc8-6154-60ad-d8c98b2b32f9"],
  "bergan": ["a16473cd-3ef8-44ba-9b84-f08ed7e3865b"],
  "broken-bow": ["e7350cc5-6ce6-a395-bd5a-98950645f22e"],
  "columbus": ["68f6c428-c77f-80e4-f01d-f0f6fa9b4f8e", "505a59e0-72a9-3b6f-7367-3574d5143814", "d3d67521-80ff-fee0-a894-74215502eb12"],
  "crete": ["c374831a-d43b-d0ee-f112-991a517fa09e", "fe849a33-b37b-7ff5-7e62-d9a7da933cf8"],
  "elmwood-murdock": ["cdceadc6-1b71-a805-ef63-e2def5211971"],
  "emf": ["699ac81b-d598-5915-534d-b6d89bfd7a8b", "030d2312-2a2f-5011-2947-e0a48e955be0"],
  "freeman": ["7cc736d2-a09f-9420-91e9-2d2308561ee2"],
  "gibbon": ["0901c201-9005-a8b0-6ac0-2a886a698aba"],
  "heartland": ["2711c303-c61c-a046-e397-d5ba06e7f0aa"],
  "jcc": ["4ec933e3-f1f3-8796-9c44-016856143849", "04c3f5b1-2cb4-bc7d-cf54-28162cb7abce"],
  "kearney": ["f29a14fc-98c8-dcda-0752-fe20939c797c", "8f8ddfbf-4671-deac-e34a-815b1ec15083"],
  "lakeview": ["1b6e46d6-df03-3eed-feea-df799dc2e7e2"],
  "lincoln-christian": ["eab29f7a-04d3-7244-f936-4d27303838a4", "98f915ad-7c36-2d50-7043-cc90050d8112", "17ca207d-f2bf-9682-e6ed-b973c9577121"],
  "mccool-junction": ["657ee4a6-b29a-34d4-d014-4343ddd19ef1", "33434147-ca0c-4d52-8b0d-7c549cde5985"],
  "milford": ["2affd446-0db6-1ae7-5a32-fc36362ee4e2", "15dc358a-ce72-c832-258d-fdf83f169178"],
  "northwest": ["849032c2-b612-2012-1d83-d427335b5403"],
  "omaha-central": ["13c06329-894e-96cf-e36d-17170aa98fd3", "08c0f8c4-29ce-b649-7c88-07309acc524d"],
  "omaha-north": ["9e0fdf26-44bd-b880-5d32-7b61e3cc2da4", "87fad440-d6a4-4067-a73f-061aff4b402b", "5413ada9-98f7-4160-b4f0-eeb045a96fee"],
  "osceola": ["0aede104-aa77-3722-e25a-948e733612f0", "51e4d62f-fd5c-ea1d-99ba-c90936ee6e64"],
  "silver-lake": ["e0229ea8-91e1-5a02-58c1-e9159f3b2e63", "2d883631-5cdf-3939-d4c2-a45a2cdaa275"],
  "striv-sports": ["18b9ee5c-127a-8f65-b26b-05eb3394c989", "f735caa5-d656-023a-17cc-30327496bd32", "7d256b27-1c85-4f4c-724d-e32f8d11f7d5"],
  "sutton": ["a3937aa0-9ac5-4b4b-8c1c-b4d579d1dbce"],
  "waverly": ["a139887c-2f33-f4c7-fdf4-f6ddb9791d1f", "da635159-728b-db05-fed9-d614a81c180c"]
};

/* School name (lowercase) -> abbreviation, from striv.tv's school list. Lets any school's
   channel page find its colors from the name on the page. */
window.STRIV_SCHOOL_NAMES = {"adams central patriots":"AC","adm tigers":"ADI","ahstw vikings":"AHIA","ainsworth bulldogs":"AIN","akron-westfield westerners":"AKIA","allen consolidated eagles":"ACS","alliance bulldogs":"ALL","alma cardinals":"ALMA","amherst broncos":"AMH","anselmo-merna coyotes":"AM","ansley/litchfield spartans":"ANLI","aquinas catholic monarchs":"AQC","arapahoe warriors":"ARAP","arcadia/loup city rebels":"ALC","archangels defenders":"ARC","archbishop bergan catholic knights":"ARCH","arlington eagles":"AR","arthur county wolves":"ACPS","ashland-greenwood bluejays":"AGPS","atlantic trojans":"ATIA","auburn bulldogs":"AUB","aurora huskies":"AUR","axtell wildcats":"AX","ballard bombers":"BBIA","bancroft-rosalie panthers":"BR","banner county wildcats":"BCPS","battle creek braves":"BAT","battle creek bravettes":"BAT","bayard tigers":"BAY","beatrice orangemen":"BEAT","beatrice lady orange":"BEAT","bellevue east chieftains":"BE","bellevue west thunderbirds":"BW","bennett county warriors":"BNCO","bennington badgers":"BEN","bertrand vikings":"BERT","bishop heelan crusaders":"bhia","bishop neumann cavaliers":"BNHS","bishop walsh spartans":"bwma","blair bears":"BCS","bloomfield bees":"BFCS","blue hill bobcats":"BHCS","blue river panthers":"BRSB","bondurant-farrar bluejays":"BF","boone central cardinals":"BC","boyd county spartans":"BCNE","boys town cowboys":"BOYS","brady eagles":"BPS","bridgeport bulldogs":"BRID","broken bow indians":"BBPS","bruning-davenport storm":"BDPS","bds eagles":"BDS","brush beetdiggers":"BRCO","buena vista bison":"BV","burwell longhorns":"BUR","cadillac all-stars":"CDL","cambridge trojans":"CAM","carroll kuemper knights":"CKIA","cass wildcats":"CASS","cb abraham lincoln lynxes":"ALHS","ccv diamonds":"CCV","cedar bluffs wildcats":"CBPS","centennial broncos":"CENT","central city bison":"CC","central valley cougars":"CVPS","centura centurions":"CEN","chadron cardinals":"CHAD","chambers/wheeler central renegades":"CWC","chambers/wheeler central/ewing renegades":"CWCE","chase county longhorns":"CCS","chevrolet all-stars":"CLT","cheylin cougars":"CHKS","chicago prep freeze":"CHIP","clarinda cardinals":"CLAR","clarkson-leigh patriots":"CL","clarkson coyotes":"CLNE","cody-kilgore unified cowboys":"CK","college view academy eagles":"CVA","colome cowboys":"CMSD","columbus discoverers":"COL","columbus lakeview vikings":"COLV","scotus central catholic shamrocks":"CS","conestoga cougars":"CPS","cornerstone christian cougars":"CORN","cornerstone sharks":"CSBS","cornerstone kings":"CSTB","cozad haymakers":"COZ","crawford rams":"CRAW","creek valley storm":"CREE","creighton bulldogs":"CB","creighton prep junior jays":"CREI","creston panthers":"CRIA","crete cardinals":"CRET","crofton warriors":"CROF","cross county cougars":"CCC","dallas center-grimes mustangs":"DCGM","david city scouts":"DC","denison monarchs":"DNIA","deshler dragons":"DESH","diller-odell griffins":"DO","doniphan-trumbull cardinals":"DT","dorchester longhorns":"DOR","douglas county west falcons":"DCW","douglas bearcats":"DGWY","duchesne roncalli cardinal pride":"DRCP","dundy county stratton tigers":"DCS","east butler tigers":"EB","east mills wolverines":"EMIA","edgemont moguls":"EDGE","elba bluejays":"ELBA","eppj wolfpack":"EPPJ","elkhorn antlers":"ELK","elkhorn north wolves":"ELKN","elkhorn south storm":"ELKS","elkhorn valley falcons":"EVS","elm creek buffaloes":"ELM","elmwood-murdock knights":"ELM-M","elwood pirates":"ELW","emerson-hubbard pirates":"EH","eustis-farnam knights":"EF","ewing tigers":"EWIN","exeter-milligan timberwolves":"EM","emf bobcats":"EMF","fairbury jeffs":"FPS","falls city tigers":"FCPS","falls city sacred heart irish":"FCSH","fcemf panthers":"FEMF","fillmore central panthers":"FC","fort calhoun pioneers":"FCCS","fort morgan co mustangs":"FMOR","franklin flyers":"FRAN","frederick golden eagles":"FRCO","freeman falcons":"FREE","fremont tigers":"FREM","fremont mills knights":"FRML","friend bulldogs":"FRI","fullerton warriors":"FULL","fusion youth fb":"FUS","garden county eagles":"GARD","gering bulldogs":"GER","gibbon buffaloes":"GIBB","giltner hornets":"GILT","glenwood rams":"GLEN","gmc all-stars":"GMC","goodland cowboys":"GDLD","gordon-rushville mustangs":"GR","gothenburg swedes":"GOTH","gicc crusaders":"GICC","grand island islanders":"GIPS","lutheran high lightning":"GILH","grand island northwest vikings":"GINW","gretna east griffins":"GRTE","gretna dragons":"GRET","griswold tigers":"GRIS","guardian angels central catholic bluejays":"GACC","h&h bearcats":"HHNE","hac liberty storm":"HAC","halstead dragons":"HALS","hampton hawks":"HAMP","harlan cyclones":"HCIA","hartington-newcastle wildcats":"HN","hartington cedar catholic trojans":"HCC","harvard cardinals":"HCU","st. cecilia bluehawks":"HSC","st. cecilia hawkettes":"HSC","hastings tigers":"HPS","hays center cardinals":"HAYS","hay springs hawks":"HSPS","heartland christian eagles":"HC","heartland huskies":"HCS","heartland lutheran red hornets":"HLHS","hemingford bobcats":"HEM","hershey panthers":"HER","hesston swathers":"HESS","h&h coyotes":"HHC","hi-line bulls":"HILI","high plains storm":"HPC","highway 91 cyclones":"H91C","hillsboro trojans":"HILL","hitchcock county falcons":"HCF","holdrege dusters":"HOLD","homer knights":"HOM","homer lady knights":"HOM","howells-dodge jaguars":"HD","htrs titans":"HTRS","humphrey bulldogs":"HLHF","humphrey st. francis flyers":"HSF","huntington prep irish":"HPTN","hyannis longhorns":"HYAN","hyundai all-stars":"hyu","ikm-manning wolves":"IKMM","indianola indians":"ICSD","johnson brock eagles":"JB","johnson county central thunderbirds":"JCC","kearney catholic stars":"KCHS","kearney bearcats":"KHS","kenesaw blue devils":"KEN","kimball longhorns":"KIM","klein bearkats":"KLTX","larned indians":"LARN","laurel-concord coleridge bears":"LCCS","lawrence-nelson raiders":"LN","lee's summit west titans":"LEES","le mars bulldogs":"LMIA","lewis central titans":"LCT","lewiston consolidated tigers":"LEW","lexington minutemen":"LEX","lexington minutemaids":"LEX","leyton warriors":"LEY","lincoln christian crusaders":"LC","lincoln east spartans":"LE","lincoln links":"LH","lincoln lutheran warriors":"LL","lincoln northeast rockets":"LNE","lincoln north star navigators":"LNS","lincoln northwest falcons":"LNW","lincoln pius x thunderbolts":"PIUS","lincoln southeast knights":"LSE","lincoln southwest silver hawks":"LSW","logan-magnolia panthers":"LOIA","logan view raiders":"LVPS","loomis wolves":"LOOM","louisville lions":"LOU","loup city red raiders":"LOUP","lourdes central catholic knights":"LOUR","lourdes central catholic lady knights":"LOUR","lnk lutheran chick-fil-a":"llcfa","lutheran northeast eagles":"LHN","lyons-decatur northeast cougars":"LDNE","madison dragons":"MAD","malcolm clippers":"MALC","maxwell wildcats":"MAX","maywood/hayes center wolves":"MHC","mccook bison":"MCK","mccool junction mustangs":"MCJ","mcpherson county longhorns":"MPCS","mead raiders":"MEAD","medicine valley raiders":"MV","meridian mustangs":"MPS","midland ia eagles":"MDLD","milford eagles":"MIL","millard north mustangs":"MN","millard south patriots":"MS","millard west wildcats":"MW","minatare indians":"MIN","minden whippets":"MIND","mitchell tigers":"MIT","morrill lions":"MORR","mount michael benedictine knights":"MMB","mt. zion prep warriors":"MZP","mullen broncos":"MULL","nebraska christian eagles":"NC","nebraska city pioneers":"NCPS","nebraska lutheran knights":"NL","neligh-oakdale warriors":"NO","nen vipers":"NEN","newman grove bluejays":"NG","newman grove/st edward panthers":"NGSE","nickerson panthers":"NICK","niobrara/verdigre cougars":"NV","norfolk catholic knights":"NCK","norfolk panthers":"NOR","norris titans":"NSD","north bend central tigers":"NBC","north central knights":"NCEN","northern valley huskies":"NVKS","north platte bulldogs":"NPPS","north platte st. patrick's irish":"NPSP","north platte st. patrick's lady irish":"NPSP","norton bluejays":"NORT","norwalk warriors":"NWIA","oakland-craig knights":"OCK","ogallala indians":"OGA","olathe north eagles":"ONKS","olathe south falcons":"OSKS","omaha benson bunnies":"OB","omaha brownell-talbot raiders":"OBT","omaha bryan bears":"OBHS","omaha burke bulldogs":"BURK","omaha central eagles":"OC","omaha christian eagles":"OCA","omaha concordia mustangs":"CON","omaha duchesne cardinals":"ODA","omaha gross catholic cougars":"OGC","omaha marian crusaders":"OM","omaha mercy monarchs":"MERC","omaha north vikings":"ON","omaha northwest huskies":"ONW","omaha roncalli catholic crimson pride":"ORC","omaha skutt catholic skyhawks":"SKUT","omaha south packers":"OS","omaha westside warriors":"OWS","o'neill eagles":"ONE","ord chanticleers":"ORD","osceola-high plains stormdogs":"OHPS","osceola bulldogs":"OSC","osmond tigers":"OCS","overton eagles":"OVR","palmer tigers":"PPS","palmyra panthers":"PAL","papillion-lavista monarchs":"PLV","papillion-lavista south titans":"PLVS","parkview christian patriots":"PCS","pawnee city indians":"PAW","paxton tigers":"PAX","pembroke hill raiders":"phmo","pender pendragons":"PEND","perkins county plainsmen":"PERK","pierce bluejays":"PIER","pierce lady bluejays":"PIER","pine bluffs hornets":"PBWY","plainview pirates":"PVPS","platteview trojans":"PLAT","plattsmouth blue devils":"PMCS","pleasanton bulldogs":"PLEA","polk county slammers":"PC","ponca indians":"PON","potter-dix coyotes":"PD","ralston rams":"RAL","randolph cardinals":"RAND","ravenna blue jays":"RAV","raymond central mustangs":"RMC","real salt lake griffins":"rsl","red cloud warriors":"RCCS","red oak tigers":"ROT","riverdale ridge ravens":"RRCO","riverside chargers":"RC","riverside bulldogs":"RSIA","sacred heart knights":"SH","saint albert saintes":"STAL","st. albert falcons":"SA","sandhills/thedford knights":"ST","sandhills valley mavericks":"SHVY","sandy creek cougars":"SCPS","santee warriors":"SANT","schuyler warriors":"SW","scottsbluff bearcats":"SCOT","scribner-snyder trojans":"SS","sedgwick county cougars":"SEDG","sergeant bluff-luton":"SBL","seward bluejays":"SEW","shelby-rising city huskies":"SRC","shelton bulldogs":"SHEL","shenandoah mustangs":"SHIA","shickley longhorns":"BDS","sidney red raiders":"SID","sidney lady raiders":"SID","silver lake mustangs":"SILV","sioux city north stars":"SCN","sioux city west wolverines":"SCW","sioux county warriors":"SCS","smoky valley vikings":"SMKY","sos rebels":"SOS","southeast cyclones":"SCWY","southern raiders":"SSD","southern valley eagles":"SV","south loup bobcats":"SLPS","so jordans studio":"so","south platte blue knights":"SPPS","south sioux city cardinals":"SSC","southwest roughriders":"SWPS","spalding academy shamrocks":"SPAL","st. edward beavers":"SEHS","st. francis indians":"SFKS","st. john tigers":"STJN","st. mary's cardinals":"SMS","st. paul wildcats":"PAUL","standing bear grizzlies":"STB","stanton vikings":"STIA","stanton mustangs":"STAN","stapleton broncos":"STAP","sterling co tigers":"STR","sterling jets":"STER","stuart broncos":"STU","summerland bobcats":"SUML","sumner-eddyville-miller mustangs":"SEM","sunrise christian buffaloes":"SCA","superior wildcats":"SUP","sutherland sailors":"SUTH","sutton mustangs":"SUTT","sutton fillies":"SUTT","syracuse rockets":"SDA","tc thunder":"TCTH","tekamah-herman tigers":"TH","thayer central titans":"TC","thomas jefferson yellow jackets":"TJ","thunder ridge longhorns":"TRKS","todd county falcons":"TCSD","torrington wy trailblazers":"TORR","tournament":"TOUR","treynor cardinals":"TREY","triangular":"TRI","tri-center trojans":"TCIA","tri county northeast wolfpack":"TCNE","tri county trojans":"TCPS","twin loup wolves":"TL","twin river titans":"TRT","umoâ¿hoâ¿ nation chiefs":"UMO","underwood eagles":"UNWD","urbandale j-hawks":"UBIA","ubc badgers":"UBC","valentine badgers":"VAL","waco warriors":"WACO","wahoo warriors":"WAH","wakefield trojans":"WAKE","wallace wildcats":"WALL","walthill bluejays":"WALT","wasatch academy tigers":"WA","wauneta-palisade broncos":"W-P","wausa vikings":"WAUS","wausa lady vikings":"WAUS","waverly vikings":"WAVE","wayne blue devils":"WAY","weeping water indians":"WEEP","west boyd spartans":"WBPS","west holt huskies":"WHPS","west monona spartans":"WMSP","west point-beemer cadets":"WP-B","westview wolverines":"WSVW","westwood rebels":"WWIA","wheatland bulldogs":"WHWY","wilber-clatonia wolverines":"W-C","wilcox-hildreth falcons":"WH","winnebago indians":"WINN","winner warriors":"WNSD","winside wildcats":"WSPS","winterset huskies":"WCSD","wisner-pilger gators":"WISP","wisner-pilger lady gators":"WISP","woodbine tigers":"WBIA","woodbury central wildcats":"WCIA","wood river eagles":"WOOD","wray eagles":"WRCO","wynot blue devils":"YNOT","york dukes":"YORK","yuma indians":"YUMA","yutan/mead patriots":"UTME","yutan chieftains":"UTAN"};

window.StrivColors = {
  /* Returns the school's accent colors, or null (use Striv orange) if it has no real colors:
       ring / ringRgb: the school color as-is (for logo rings and glows)
       text:           the same color, darkened only if needed to read on a white page
       textDark:       the same color, lightened only if needed to read on dark mode's dark page */
  /* Abbreviation for a school name: exact match first, then a list name that ends with it
     (e.g. "Lakeview Vikings" -> "Columbus Lakeview Vikings"). Handles "Mustangs/Fillies". */
  abbrFromName: function (name) {
    var map = window.STRIV_SCHOOL_NAMES || {};
    var tries = String(name || "").toLowerCase().split("/").map(function (t, i, all) {
      return i === 0 ? t.trim() : all[0].trim().split(" ").slice(0, -1).concat(t.trim()).join(" ");
    });
    for (var i = 0; i < tries.length; i++) if (map[tries[i]]) return map[tries[i]];
    var keys = Object.keys(map);
    for (var j = 0; j < tries.length; j++) {
      var hit = keys.filter(function (k) { return k.slice(-(tries[j].length + 1)) === " " + tries[j]; });
      if (hit.length === 1) return map[hit[0]];
    }
    return null;
  },
  accent: function (abbr) {
    var pair = abbr && window.STRIV_SCHOOL_COLORS[abbr];
    if (!pair) return null;
    if (pair[0] === "000000" && pair[1] === "000000") return null;   // placeholder entries
    function rgb(h) { return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
    function lum(c) { return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
    function hex(c) { return "#" + c.map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join(""); }
    // Color 1, unless it's basically white; then color 2
    var ring = rgb(pair[0]);
    if (lum(ring) > 0.9) ring = rgb(pair[1]);
    if (lum(ring) > 0.9) return null;
    // Text version: darken bright colors (yellow, gold, light blue) so they read on white
    var text = ring.slice(), L = lum(text);
    if (L > 0.55) { var k = 0.55 / L; text = text.map(function (v) { return Math.round(v * k); }); }
    // Dark mode version: lighten dark colors (navy, maroon, black) so they read on the dark page
    var textDark = ring.slice(), D = lum(textDark);
    if (D < 0.6) { var f = (0.6 - D) / (1 - D); textDark = textDark.map(function (v) { return Math.round(v + (255 - v) * f); }); }
    return { ring: hex(ring), ringRgb: ring.join(","), text: hex(text), textDark: hex(textDark) };
  }
};
