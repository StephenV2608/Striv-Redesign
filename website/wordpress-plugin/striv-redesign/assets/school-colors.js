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

window.StrivColors = {
  /* Returns the school's accent colors, or null (use Striv orange) if it has no real colors:
       ring / ringRgb: the school color as-is (for logo rings and glows)
       text:           the same color, darkened only if needed to read on a white page */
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
    return { ring: hex(ring), ringRgb: ring.join(","), text: hex(text) };
  }
};
