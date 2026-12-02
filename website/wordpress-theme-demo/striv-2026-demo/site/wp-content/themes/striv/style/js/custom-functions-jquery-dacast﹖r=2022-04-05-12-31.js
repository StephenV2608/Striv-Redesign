//Functions to control the scroller element
var EventsScroller =
{
	tw: 0,
	bw: 0,
	mv: '',
	numpg: 0,
	numevents: 0,

	init: function () {

		//Add code to cancel the default action of the scroller links
		var nls = jQuery("#events-slider a");

		if (jQuery('#events-ticker').hasClass('channel')) { //Channel Pages

			//Observe right ads to make them sticky when scrolling
			jQuery(window).scroll(function () {
				EventsScroller.stickyAds();
			});

			//Upcoming Events actions
			//Zebra-stripe the events
			for (i = 1; i < nls.length; i += 2) {
				nls.eq(i).addClass('odd');
			}

			EventsScroller.numevents = nls.length;

			//Figure the height of the scroller
			var h = (nls.length * 60) + nls.length;

			//If less than 4 events, shorten the height of the element
			if (nls.length < 1) { //Hide the element if no events
				jQuery('#events-ticker').hide();

			} else if (nls.length < 4) {
				jQuery('#events-ticker').css({ height: h + 'px', overflow: 'hidden' });
				jQuery('#nextevents').hide();
			}

			EventsScroller.th = jQuery('#events-slider').height();

			jQuery('#nextevents').click(function () { EventsScroller.moveUp() });
			jQuery('#prevevents').click(function () { EventsScroller.moveDown() });


			//Scoreboard actions			
			//Zebra-stripe the scores
			var scrs = jQuery("#scoreboard-ticker .scoreboard a");
			//console.log(scrs.length);
			for (i = 1; i < scrs.length; i += 2) {
				scrs.eq(i).addClass('odd');
			}

			//Figure the height of the scroller
			var eh = (scrs.length * 60) + scrs.length;

			//If less than 3 scores, shorten the height of the element
			if (scrs.length < 3 && scrs.length > 0) {
				jQuery('#scoreboard-ticker').css({ height: eh + 10 + 'px', overflow: 'hidden' });
				jQuery('#nextscores').hide();
			}

			//Actions to switch sports
			jQuery('#sport-select a').click(function (event) {
				event.preventDefault();

				jQuery('.scores-slider').hide();

				jQuery('.scoreboard').removeClass('active');

				var newboard = this.readAttribute('rel');
				jQuery('#' + newboard).show();

				jQuery('#' + newboard + ' .scoreboard').addClass('active');

				jQuery('#sport-select').hide();
				jQuery('#scores-expand').removeClass('expanded');
			});

			if (jQuery('#scoreboard-ticker').length) {

				jQuery('#scores-expand').click(function (event) {
					event.preventDefault();

					if (jQuery('#scores-expand').hasClass('expanded')) {
						jQuery('#sport-select').hide();
						jQuery('#scores-expand').removeClass('expanded');
					} else {
						jQuery('#sport-select').show();
						jQuery('#scores-expand').addClass('expanded');
					}
				});

				jQuery('#prevscores').click(function () { EventsScroller.scoresMoveDown() });
				jQuery('#nextscores').click(function () { EventsScroller.scoresMoveUp() });
			}

		} else { //Normal scroller

			EventsScroller.numevents = nls.length;
			EventsScroller.numpg = Math.ceil(nls.length / 5) - 1;
			//alert('Number of Pages: '+EventsScroller.numpg)
			var w = (nls.length * 141) + 10;
			jQuery('#events-slider').css({ width: w + 'px' }); //Set the width of the scroller <ul>

			EventsScroller.tw = jQuery('#events-slider').width();
			//console.log(EventsScroller.tw );

			jQuery('#prevevents').click(function () { EventsScroller.moveRight() });
			jQuery('#nextevents').click(function () { EventsScroller.moveLeft() });

			//Expand/Contract the Channels area
			jQuery('#more-channels').click(function () { EventsScroller.showAllChannels() });
			jQuery('#less-channels').click(function () { EventsScroller.showLessChannels() });

		}
	},


	moveLeft: function () {
		var p = jQuery('#events-slider').position();

		if (p.left >= (((EventsScroller.numevents - 5) * (-141)))) { //Stop the scroll if it is already on the last page
			jQuery('#events-slider').animate({ left: p.left - 141 }, 500);
		}
	},

	moveRight: function () {
		var p = jQuery('#events-slider').position();
		//console.log(p.left);

		if (p.left <= -1) { //Stop the scroll if it is already on the first page
			jQuery('#events-slider').animate({ left: p.left + 141 }, 500);
		}
	},

	moveUp: function () {
		jQuery('#events-slider').animate({ top: "-=61" }, 300, function () {
			var p = jQuery('#events-slider').position();
			//console.log(p.top);
			if (p.top < 0) { //Show the top scroller if our position is negative
				jQuery('#prevevents').show();
				jQuery('#events-ticker').css({ 'padding-top': '17px' });
			} else {
				jQuery('#prevevents').hide();
				jQuery('#events-ticker').css({ 'padding-top': '0px' });
			}
		});
	},

	moveDown: function () {
		jQuery('#events-slider').animate({ top: "+=61" }, 300, function () {
			var p = jQuery('#events-slider').position();
			//console.log(p.top);
			if (p.top < 0) { //Show the top scroller if our position is negative
				jQuery('#prevevents').show();
				jQuery('#events-ticker').css({ 'padding-top': '17px' });
			} else {
				jQuery('#prevevents').hide();
				jQuery('#events-ticker').css({ 'padding-top': '0px' });
			}
		});
	},

	showAllChannels: function () {
		jQuery('#channels-grid').addClass('expanded');
		jQuery('#more-channels').hide();
		jQuery('#less-channels').show();
	},

	showLessChannels: function () {
		jQuery('#channels-grid').removeClass('expanded');
		jQuery('#more-channels').show();
		jQuery('#less-channels').hide();
	},

	scoresMoveUp: function () {
		jQuery('.scoreboard.active').animate({ top: "-=61" }, 300, function () {
			var p = jQuery('.scoreboard.active').position();
			//console.log(p.top);
			if (p.top < 0) { //Show the top scroller if our position is negative
				jQuery('#prevscores').show();
				jQuery('.scoreboard.active').parent().css({ 'margin-top': '17px' });
				jQuery('#scoreboard-ticker').css({ 'height': '231px' });
			} else {
				jQuery('#prevscores').hide();
				jQuery('.scoreboard.active').parent().css({ 'margin-top': '0px' });
				jQuery('#scoreboard-ticker').css({ 'height': '210px' });
			}
		});
	},

	scoresMoveDown: function () {
		jQuery('.scoreboard.active').animate({ top: "+=61" }, 300, function () {
			var p = jQuery('.scoreboard.active').position();
			//console.log(p.top);
			if (p.top < 0) { //Show the top scroller if our position is negative
				jQuery('#prevscores').show();
				jQuery('.scoreboard.active').parent().css({ 'margin-top': '17px' });
				jQuery('#scoreboard-ticker').css({ 'height': '231px' });
			} else {
				jQuery('#prevscores').hide();
				jQuery('.scoreboard.active').parent().css({ 'margin-top': '0px' });
				jQuery('#scoreboard-ticker').css({ 'height': '210px' });
			}
		});
	},

	stickyAds: function () {
		var window_width = jQuery(window).width(); // Usable window width
		var window_height = jQuery(window).height(); //Usable window height

		var right_height = jQuery('#right-ads').height();

		var content_height = (jQuery('#content').height() + 65) - right_height;
		//console.log(content_height);

		var numads = jQuery('#right-ads').children().length;

		var p = jQuery(window).scrollTop();
		//console.log(p);
		if (numads > 2 && window_width > 1199) { //Stick on the bottom ad if there are more than 2
			if (numads == 4) {
				var downtrigger = 1675 - window_height;
			} else {
				var downtrigger = 1415 - window_height;
			}
			if ((p >= downtrigger) && (window_width > 750)) {
				jQuery('#right-ads').addClass('sticky');
				jQuery('#right-ads').addClass('bottom');
			} else {
				jQuery('#right-ads').removeClass('sticky');
				jQuery('#right-ads').removeClass('bottom');
			}

		} else {
			var downtrigger = 575;
			if ((p >= downtrigger) && (window_width > 750)) {
				jQuery('#right-ads').addClass('sticky');
			} else {
				jQuery('#right-ads').removeClass('sticky');
			}
		}

		if (jQuery('#right-ads').hasClass('sticky') && p > content_height) {
			jQuery('#right-ads').addClass('avoid-footer');
		} else {
			jQuery('#right-ads').removeClass('avoid-footer');
		}
		//console.log(downtrigger);

	}
}


//Related Info (Channel Page Areas) Masonry & Sorting
var RelatedInfo =
{
	filtered: false,
	container: '',
	msnryactive: false,
	msnry: '',
	tw: 0,
	bw: 0,
	mv: '',
	numpg: 0,
	numevents: 0,

	init: function () {
		// hide empty #stream
		jQuery("#stream:not(:has(> *))").css("display", "none");

		if (jQuery('#social-feed').length > 0) {
			RelatedInfo.container = document.querySelector('#social-feed');

			var window_width = jQuery(window).width(); // Usable window width

			if (window_width < 750) {
				/*RelatedInfo.msnry = new Masonry( RelatedInfo.container, {
					// Masonry options
					columnWidth: '.grid-sizer',
					itemSelector: '.item',
					//isOriginLeft: false,
					gutter: 0,
					isFitWidth: true,
		            isAnimated: true
				});*/
				//Do nothing

			} else if (window_width < 1025) {
				RelatedInfo.msnry = new Masonry(RelatedInfo.container, {
					// Masonry options
					columnWidth: '.grid-sizer',
					itemSelector: '.item',
					//isOriginLeft: false,
					gutter: 10,
					isFitWidth: true,
					isAnimated: true
				});

			} else if (window_width < 1200) {
				RelatedInfo.msnry = new Masonry(RelatedInfo.container, {
					// Masonry options
					itemSelector: '.item',
					columnWidth: 347,
					//isOriginLeft: false,
					gutter: 10,
					isFitWidth: true,
					isAnimated: true
				});

			} else {
				RelatedInfo.msnry = new Masonry(RelatedInfo.container, {
					// Masonry options
					itemSelector: '.item',
					columnWidth: 360,
					//isOriginLeft: false,
					gutter: 10,
					isFitWidth: true,
					isAnimated: true
				});
			}

			RelatedInfo.msnryactive = true;

			//Listen for clicks on the top tabs (Channel Page)
			jQuery('#desktop-tabs a').click(function (event) {
				event.preventDefault();

				var sortval = jQuery(this).attr('rel');
				//console.log(sortval);

				var players = jQuery("#big-player, #main-column .stream-container");

				var stream = jQuery('#stream');
				var onDemand = jQuery('#on-demand');
				var schoolBlog = jQuery('#school-blog');
				var strivSports = jQuery('#striv-sports-posts');
				var youTube = jQuery('#youtube');
				var socialFeed = jQuery('#social-feed');
				var contactInfo = jQuery('#contact-info');
				var scheduleTab = jQuery('#schedule-info');
				var topTitle = jQuery('#top-title');

				if (sortval == 'main') {
					topTitle.html('');
					players.show();
					if (stream) { stream.show(); }
					if (onDemand) { onDemand.show(); }
					if (schoolBlog) { schoolBlog.show(); }
					if (strivSports) { strivSports.show(); }
					if (youTube) { youTube.show(); }
					if (socialFeed) { socialFeed.show(); }
					if (contactInfo) { contactInfo.hide(); }
					if (scheduleTab) { scheduleTab.hide(); }

				} else if (sortval == 'live') {
					topTitle.html('');
					players.show();
					if (stream) { stream.hide(); }
					if (onDemand) { onDemand.hide(); }
					if (schoolBlog) { schoolBlog.hide(); }
					if (strivSports) { strivSports.hide(); }
					if (youTube) { youTube.hide(); }
					if (socialFeed) { socialFeed.hide(); }
					if (contactInfo) { contactInfo.hide(); }
					if (scheduleTab) { scheduleTab.hide(); }

				} else if (sortval == 'ondemand') {
					topTitle.html('On-Demand');
					players.hide();
					if (stream) { stream.show(); }
					if (onDemand) { onDemand.show(); }
					if (schoolBlog) { schoolBlog.hide(); }
					if (strivSports) { strivSports.hide(); }
					if (youTube) { youTube.hide(); }
					if (socialFeed) { socialFeed.hide(); }
					if (contactInfo) { contactInfo.hide(); }
					if (scheduleTab) { scheduleTab.hide(); }

				} else if (sortval == 'social') {
					topTitle.html('Social');
					players.hide();
					if (stream) { stream.show(); }
					if (onDemand) { onDemand.hide(); }
					if (schoolBlog) { schoolBlog.hide(); }
					if (strivSports) { strivSports.hide(); }
					if (youTube) { youTube.show(); }
					if (socialFeed) { socialFeed.show(); }
					if (contactInfo) { contactInfo.hide(); }
					if (scheduleTab) { scheduleTab.hide(); }

				} else if (sortval == 'contact') {
					topTitle.html('Contact');
					players.hide();
					if (stream) { stream.hide(); }
					if (onDemand) { onDemand.hide(); }
					if (schoolBlog) { schoolBlog.hide(); }
					if (strivSports) { strivSports.hide(); }
					if (youTube) { youTube.hide(); }
					if (socialFeed) { socialFeed.hide(); }
					if (contactInfo) { contactInfo.show(); }
					if (scheduleTab) { scheduleTab.hide(); }

				} else if (sortval == 'schedule') {
					topTitle.html('Schedule');
					players.hide();
					if (stream) { stream.hide(); }
					if (onDemand) { onDemand.hide(); }
					if (schoolBlog) { schoolBlog.hide(); }
					if (strivSports) { strivSports.hide(); }
					if (youTube) { youTube.hide(); }
					if (socialFeed) { socialFeed.hide(); }
					if (contactInfo) { contactInfo.hide(); }
					if (scheduleTab) { scheduleTab.show(); }

				}

				jQuery('#desktop-tabs a').removeClass('active');
				jQuery(this).addClass('active');
			});

			// we need to resize the layout, I think
			RelatedInfo.msnry.layout();

			//On-Demand Slider 
			if (jQuery('#ondemand-slider').length > 0) {
				var nls = jQuery("#ondemand-slider a");
				RelatedInfo.numevents = nls.length;
				RelatedInfo.numpg = Math.ceil(nls.length / 4) - 1;
				//alert('Number of Pages: '+RelatedInfo.numpg)
				var w = (nls.length * 178) + 10;
				jQuery('#ondemand-slider').css({ width: w + 'px' }); //Set the width of the scroller <ul>

				RelatedInfo.tw = jQuery('#ondemand-slider').width();

				jQuery('#prevvids').click(function () { RelatedInfo.moveRight() });
				jQuery('#nextvids').click(function () { RelatedInfo.moveLeft() });
			}
		}

		if (window.location.hash) {
			var hashval = window.location.hash.substring(1);
			//console.log(hashval);	

			//Trigger a click event on the proper link
			jQuery('#desktop-tabs a[rel=' + hashval + ']').trigger('click');
			window.scrollTo(0,0);
		}

	},

	moveLeft: function () {
		var p = jQuery('#ondemand-slider').position();

		if (p.left >= (((RelatedInfo.numevents - 5) * (-178)))) { //Stop the scroll if it is already on the last page
			jQuery('#ondemand-slider').animate({ left: p.left - 178 }, 500);
			jQuery('#prevvids').show();
		} else {
			jQuery('#nextvids').hide();
		}
	},

	moveRight: function () {
		var p = jQuery('#ondemand-slider').position();
		console.log(p.left);

		if (p.left <= -1) { //Stop the scroll if it is already on the first page
			jQuery('#ondemand-slider').animate({ left: p.left + 178 }, 500);
			jQuery('#nextvids').show();
		} else {
			jQuery('#prevvids').hide();
		}
	}
}


//Functions to control the dates scroller element on the Upcoming Events page
var DatesScroller =
{
	tw: 0,
	bw: 0,
	mv: '',
	numpg: 0,
	numevents: 0,

	init: function () {
		//Add code to cancel the default action of the scroller links
		var nls = jQuery("#dates-slider-container a");

		DatesScroller.numevents = nls.length;
		DatesScroller.numpg = Math.ceil(nls.length / 7) - 1;
		//console.log('Number of Pages: '+DatesScroller.numpg)
		var w = (nls.length * 60) + 10;

		DatesScroller.tw = jQuery('#dates-slider-container').width();

		jQuery('#prev-dates').click(function (event) {
			event.preventDefault();
			//console.log('Move right');
			var p = jQuery('#dates-slider-container').position();
			if (p.left < -1) { //Stop the scroll if it is already on the first page
				jQuery('#dates-slider-container').animate({ left: p.left + 420 }, 500);
			}
		});

		jQuery('#next-dates').click(function (event) {
			event.preventDefault();
			//console.log('Move right');
			var p = jQuery('#dates-slider-container').position();
			if (p.left >= (((DatesScroller.numevents - 8) * (-60)))) { //Stop the scroll if it is already on the last page
				jQuery('#dates-slider-container').animate({ left: p.left - 420 }, 500);
			}
		});

		//Listen for clicks on the top tabs
		if (window.location.href.indexOf("newui") !== -1){
		jQuery('#events-tabs li').click(function (event) {
			event.preventDefault();

			var sortval = jQuery(this).attr('rel');
			if (sortval == 'athletic_events') {
				jQuery('#athletic_events').show();
				jQuery('#academic_events').hide();
			} else {
				jQuery('#athletic_events').hide();
				jQuery('#academic_events').show();
			}

			jQuery('#events-tabs li').removeClass('active');
			jQuery(this).addClass('active');
		});
		} else {
		jQuery('#events-tabs li').click(function (event) {
                	event.preventDefault();
			
			var text = jQuery(this).text();

			if (text.toLowerCase() != "all"){
				jQuery(".event-rows.new-layout .upcoming-event").hide();
				jQuery(".event-rows.new-layout .upcoming-event." + jQuery(this).attr('rel')).show();

				jQuery(".event-rows.new-layout h5.event-type").hide();
				jQuery(".event-rows.new-layout h5.event-type").filter((b,e) => { return text == jQuery(e).text(); }).show();
			} else {
				jQuery(".event-rows.new-layout h5.event-type").show();
				jQuery(".event-rows.new-layout .upcoming-event").show();
			}
			jQuery("#events-tabs li").removeClass("active");
			jQuery(this).addClass("active");
		});
		jQuery("#events-tabs li.active").click();
		jQuery("#academic_events").show();
		}

		//Listen for clicks on the sharing buttons
		jQuery('.event-rows.new-layout .upcoming-event .sharing-wrapper .sharing_icon').click(function (event) {
			event.preventDefault();

			jQuery(this).next().toggle();
		});

		//Jump to the proper date when selected
		jQuery('#mobile-dates-picker').change(function (event) {
			var selectedDate = jQuery(this).val();
			window.location = 'http://striv.tv/upcoming-events/?date=' + selectedDate;
		});
	}
}


//Video Switcher
var VideoSwitch =
{
	player_id: '',
	player_key: '',
	ondemandPlayer: '',

	init: function () {
		jQuery('a.play_btn, a.play_txt').click(function (event) {
			event.preventDefault();

			var container = jQuery(this).parent();

			var vid = jQuery(this).atr('href').substr(17);

			var vh = jQuery(this).attr('vheight');
			var vw = jQuery(this).attr('vwidth');

			var v = '<iframe src="https://player.vimeo.com/video/' + vid + '/?autoplay=1" width="' + vw + '" height="' + vh + '" frameborder="0" id="header_video" webkitAllowFullScreen mozallowfullscreen allowFullScreen></iframe>';

			container.html(v);

		});

		//Embed the Live Player
		if (jQuery('#main-video').length > 0 && jQuery("#live-container").length > 0) {
			var live_id = jQuery('#main-video').attr('data-mediaid');
			dacast(live_id, 'live-container');
			dacast.players[live_id].onReady(function () {
				//console.log('Live player is ready');
			});
		}

		if (jQuery('#secondary-video').length > 0) {
			var sec_id = jQuery('#secondary-video').attr('data-mediaid');
			dacast(sec_id, 'secondary-container', { width: 730, height: 412 });
			dacast.players[sec_id].onReady(function () { });
		}

		if (jQuery("#tertiary-video").length > 0){
			var third_id = jQuery("#tertiary-video").attr("data-mediaid");
			dacast(third_id, "tertiary-container", {width:730, height:412});
			dacast.players[third_id].onReady(function (){});
		}

		function getFullContentID(vodID){
			if (vodID.indexOf("-") == -1){
				return '88949_f_' + vodID;
			} else {
				return '8d3ed580ad79a4cd55db82be8f2988e0-vod-' + vodID;
			}
		}
		function getIframeURL(vodID){
			if (vodID.indexOf("-") == -1){
				return 'https://iframe.dacast.com/b/88949/f/' + vodID;
			} else {
				return 'https://iframe.dacast.com/vod/8d3ed580ad79a4cd55db82be8f2988e0/' + vodID;
			}
		}
		//Functions for On-Demand Videos on Channel page
		if (jQuery('#ondemand-video').length > 0) {
			var vid_id = jQuery('#ondemand-video').attr('data-initial');
			VideoSwitch.ondemandPlayer = getFullContentID(vid_id);
			//console.log(VideoSwitch.ondemandPlayer);
			//dacast(VideoSwitch.ondemandPlayer, 'ondemand-container');
			jQuery("#ondemand-container").html("<iframe src='" + getIframeURL(vid_id) + "' style='width:100%;height:100%;min-height:400px' allowfullscreen />");

			/*
			dacast.players[VideoSwitch.ondemandPlayer].onPlay(function () {
				console.log('OnDemand player is going');
			});*/

			jQuery('a.ondemand-thumb').click(function (event) {
				//console.log('This is the new script');
				//console.log(VideoSwitch.ondemandPlayer);
				//console.log(dacast.players);
				event.preventDefault()

				var player_id = jQuery(this).attr('rel');
				var vid_title = jQuery(this).attr('title');
				var media_id = jQuery(this).attr('media_id');
				//var vid_desc = this.readAttribute('description');

				/*
				if(dacast.players[VideoSwitch.ondemandPlayer].ready()){
					dacast.players[VideoSwitch.ondemandPlayer].dispose();
				} */
				VideoSwitch.ondemandPlayer = getFullContentID(media_id);
				//dacast(VideoSwitch.ondemandPlayer, 'ondemand-container');
				jQuery("#ondemand-container iframe").attr("src", getIframeURL(media_id));

				//Update the title and description
				jQuery('#current-video').html(vid_title);
				//$('ondemand-description').update(vid_desc);

				//Show/hide thumbnails
				jQuery('a.ondemand-thumb').show();
				jQuery(this).hide();
			});
		}

		/*
		//Functions for YouTube Videos (Desktop Overlay)
		if (jQuery('#youtube').length > 0) {
			var window_width = jQuery(window).width(); // Usable window width
			
			if (window_width > 749) {
				jQuery('.youtube-link').fancybox({
					youtube : {
						autoplay: 1
					}
				});
			}	
		}
		
		if (jQuery('#right-ads').length > 0) {
			var window_width = jQuery(window).width(); // Usable window width
			
			if (window_width > 749) {
				jQuery('#right-ads a[href*="youtube.com"], #right-ads a[href*="youtu.be"]').fancybox({
					youtube : {
						autoplay: 1
					}
				});
			}
		}*/
	}
}


//Functions to square up the columns
var EvenColumns =
{
	init: function () {
		if (jQuery('#innercontent').length > 0) {
			var mheight = jQuery('#innercontent').height();
			var rheight = jQuery('#sidebar').height();

			if (rheight > mheight) {
				var newheight = rheight;
				//$('innercontent').setStyle({height: newheight+'px'});	
			} else if (mheight > rheight) {
				if (jQuery('#sidebar').hasClass('channel')) {
					//What to do if it's a channel page?
				} else {
					var newheight = mheight + 70;
					jQuery('#sidebar').css({ height: newheight + 'px' });
				}
			}
		}

	}

}


//Events Expandable Areas
var ExpandableEvents =
{
	init: function () {
		jQuery('div.expandable h4').click(function (event) {
			event.preventDefault();

			jQuery(this).parent().toggleClass('show');
		});

	}
}


//Channel Search
var ChannelSearch =
{
	init: function () {

		if (jQuery('#channelsearch').length > 0) {
			var search = jQuery('#channelsearch');

			search.focus(function (event) { jQuery(this).val(''); jQuery(this).removeClass('normal'); });

			search.keypress(function (event) {
				//console.log(jQuery(this).val().toLowerCase());
				jQuery('#channels-list').show();

				var searchStyle = jQuery('#search_style');

				if (jQuery(this).val().length > 0) {
					// look ma, no indexOf!
					// add handling for multiple keywords:
					var idsAttributeQuery = jQuery(this).val().toLowerCase().split(" ").map((a) => 
							("#channel-search #channels-list a.searchable:not([data-index*=\""+a+"\"])")).join(",");
					var classAttributeQuery = jQuery(this).val().toLowerCase().split(" ").map((a) => 
							(".channel-search .channels-list a.searchable:not([data-index*=\""+a+"\"])")).join(",");
					searchStyle.html(idsAttributeQuery + ", " + classAttributeQuery + "{ display: none; }");

				} else {
					searchStyle.html('');
				}
			});

			if (search.hasClass('schools-list')) {
				jQuery('#channels-list a.searchable').click(function (event) {
					event.preventDefault();
					//console.log('school clicked');

					var fullname = jQuery(this).html();
					var abbr = jQuery(this).attr('data-abbr');
					//console.log(fullname+' '+abbr);

					jQuery('#channelsearch').addClass('normal');
					jQuery('#channelsearch').val(fullname);
					jQuery('#opponent_full').val(fullname);
					jQuery('#opponent_short').val(abbr);
					jQuery('#channels-list').hide();
				});

			} else {
				search.blur(function () { if (jQuery(this).val().length == 0) { jQuery('#channels-list').hide(); } });
			}
		}

		var cSearches = jQuery('input.channelsearch');
		for (i = 0; i < cSearches.length; i++) {
			var parent = cSearches.eq(i).closest('.channel-search');

			cSearches.eq(i).focus(function (event) { 
				jQuery(this).val(''); 
				jQuery(this).removeClass('normal'); 
				parent.find(".opponent_full, .opponent_short").val("");
			});

			cSearches.eq(i).on("change", function(evt){ 
				if (jQuery(this).val() == "") {  
					//var p = jQuery(this).closest(".channel-search");
					parent.find(".opponent_full").val("");
					parent.find(".opponent_short").val("");
				}
			});

			cSearches.eq(i).keypress(function (event) {
				var parent = jQuery(this).closest('.channel-search');

				parent.children('.channels-list').show();

				var searchStyle = jQuery('#search_style');

				if (jQuery(this).val().length > 0) {
					// look ma, no indexOf!
					var idsAttributeQuery = jQuery(this).val().toLowerCase().split(" ").map((a) => 
							("#channel-search #channels-list a.searchable:not([data-index*=\""+a+"\"])")).join(",");
					var classAttributeQuery = jQuery(this).val().toLowerCase().split(" ").map((a) => 
							(".channel-search .channels-list a.searchable:not([data-index*=\""+a+"\"])")).join(",");
					searchStyle.html(idsAttributeQuery + ", " + classAttributeQuery + "{ display: none; }");

				} else {
					searchStyle.html('');
				}
			});

			cSearches.eq(i).blur(function (event) {
				if (jQuery(this).val().length == 0) {
					parent.children('.channels-list').hide();
				}
			});
		}

		jQuery('.channel-search a.searchable').click(function (event) {
			event.preventDefault();
			//console.log('school clicked');

			var fullname = jQuery(this).html();
			var abbr = jQuery(this).attr('data-abbr');
			var containing = jQuery(this).closest('.channel-search');
			//console.log(fullname+' '+abbr);

			containing.children('.channelsearch').val(fullname);
			containing.children('.opponent_full').val(fullname);
			containing.children('.opponent_short').val(abbr);
			containing.children('.channels-list').hide();
		});

		jQuery(".channelsearch").on("keyup", function(){ jQuery(this).parent().find("input.opponent_full").val(jQuery(this).val());});
		jQuery("#channelsearch").on("keyup", function(){ jQuery("#opponent_full").val(jQuery(this).val());});

		//Add a function for the blog search
		if (jQuery('#search-btn').length > 0) {
			jQuery('#search-btn').click(function (event) {
				event.preventDefault();

				var window_width = jQuery(window).width(); // Usable window width

				if (window_width > 749) { //Desktop
					jQuery('#search-btn').animate({ width: '245px' }, 500);
					jQuery('#searchbox').show(700);

				} else { //Mobile
					jQuery('#search-btn').hide();
					jQuery('#searchbox').show(200);
				}

			});
		}
	}
}


//Mobile Nav
var MobileNav =
{
	init: function () {
		//Primary Nav Listeners
		jQuery('#nav_btn').click(function (event) {
			event.preventDefault();

			var nav = jQuery('#primary-nav-container');

			if (nav.hasClass('active')) {
				//Slide the menu back off-screen
				jQuery(nav).animate({ right: '-100%' }, 200, "swing", function(){
					jQuery(nav).removeClass('active');
					jQuery('#nav_btn').removeClass('active');
				});

			} else {
				//Slide the menu in
				jQuery(nav).addClass('active');
				jQuery('#nav_btn').addClass('active');
				jQuery(nav).animate({ right: '0px' }, 200);

			}
		});

		jQuery('#nav_close_btn').click(function (event) {
			event.preventDefault();

			var nav = jQuery('#primary-nav-container');

			//Slide the menu back off-screen
			jQuery(nav).animate({ right: '-100%' }, 200);
			jQuery(nav).removeClass('active');
			jQuery('#nav_btn').removeClass('active');
		});

		if (jQuery('#social-filters-heading').length > 0) {
			jQuery('#social-filters-heading').click(function (event) {
				event.preventDefault();

				jQuery('#social-filters').toggleClass('active');
			});
		}

		if (jQuery('#mobile-tabs').length > 0) {
			var window_width = jQuery(window).width(); // Usable window width

			if (window_width < 750) {
				jQuery('#events').hide();
			}

			jQuery('#mobile-tabs a').click(function (event) {
				event.preventDefault();

				var newtab = jQuery(this).attr('rel');

				var players = jQuery("#big-player, #main-column .stream-container");
				var stream = jQuery('#stream');
				var onDemand = jQuery('#on-demand');
				var schoolBlog = jQuery('#school-blog');
				var strivSports = jQuery('#striv-sports-posts');
				var youTube = jQuery('#youtube');
				var socialFeed = jQuery('#social-feed');
				var contactInfo = jQuery('#contact-info');
				var scheduleTab = jQuery('#schedule-info');
				var topTitle = jQuery('#top-title');

				if (newtab == 'events') {
					jQuery(topTitle).html('Events');

					jQuery('#main-column').hide();

					players.hide();
					if (stream.length > 0) { jQuery(stream).hide(); }
					if (onDemand.length > 0) { jQuery(onDemand).hide(); }
					if (schoolBlog.length > 0) { jQuery(schoolBlog).hide(); }
					if (strivSports.length > 0) { jQuery(strivSports).hide(); }
					if (youTube.length > 0) { jQuery(youTube).hide(); }
					if (socialFeed.length > 0) { jQuery(socialFeed).hide(); }
					if (contactInfo.length > 0) { jQuery(contactInfo).hide(); }
					if (scheduleTab.length > 0) { jQuery(scheduleTab).hide(); }

					jQuery('#stream-link').removeClass('active');
					jQuery('#contact-link').removeClass('active');
					jQuery('#events').show();
					jQuery('#events-link').addClass('active');
					jQuery('#innercontent').css({ 'height': jQuery('#events').height() + 30 + 'px' });

				} else if (newtab == 'contact-info') {
					jQuery(topTitle).html('Contact');

					jQuery('#main-column').show();

					players.hide();
					if (stream.length > 0) { jQuery(stream).hide(); }
					if (onDemand.length > 0) { jQuery(onDemand).hide(); }
					if (schoolBlog.length > 0) { jQuery(schoolBlog).hide(); }
					if (strivSports.length > 0) { jQuery(strivSports).hide(); }
					if (youTube.length > 0) { jQuery(youTube).hide(); }
					if (socialFeed.length > 0) { jQuery(socialFeed).hide(); }
					if (contactInfo.length > 0) { jQuery(contactInfo).show(); }
					if (scheduleTab.length > 0) { jQuery(scheduleTab).hide(); }

					jQuery('#contact-link').addClass('active');
					jQuery('#events').hide();
					jQuery('#right-ads').hide();
					jQuery('#events-link').removeClass('active');
					jQuery('#stream-link').removeClass('active');
					jQuery('#innercontent').css({ 'height': 'auto' });

				} else {
					jQuery(topTitle).html('');

					jQuery('#main-column').show();

					players.show();
					if (stream.length > 0) { jQuery(stream).show(); }
					if (onDemand.length > 0) { jQuery(onDemand).show(); }
					if (schoolBlog.length > 0) { jQuery(schoolBlog).show(); }
					if (strivSports.length > 0) { jQuery(strivSports).show(); }
					if (youTube.length > 0) { jQuery(youTube).show(); }
					if (socialFeed.length > 0) { jQuery(socialFeed).show(); }
					if (contactInfo.length > 0) { jQuery(contactInfo).hide(); }
					if (scheduleTab.length > 0) { jQuery(scheduleTab).hide(); }

					jQuery('#stream-link').addClass('active');
					jQuery('#contact-link').removeClass('active');
					jQuery('#events').hide();
					jQuery('#events-link').removeClass('active');
					jQuery('#innercontent').css({ 'height': 'auto' });
				}
			});
		}
	},

	switchTabs: function (event) {


	}
}


//Homepage Elements Selective Loading
var HomepageLoad =
{
	loadIntro: false,

	init: function () {
		var window_width = jQuery(window).width(); // Usable window width

		if (window_width > 749) {
			//Build the Intro Video Area
			var bg = jQuery('#intro-video').attr('data-bg');
			jQuery('#intro-video').css({ backgroundImage: 'url(' + bg + ')' });
			jQuery('#intro-video').addClass('active');

			HomepageLoad.loadIntro = true;
		}

		//Observe browser re-size to load the image if needed
		window.addEventListener("resize", function () {
			var window_width = jQuery(window).width(); // Usable window width

			if (window_width > 749 && HomepageLoad.loadIntro == false) {
				//Build the Intro Video Area
				var bg = jQuery('#intro-video').attr('data-bg');
				jQuery('#intro-video').css({ backgroundImage: 'url(' + bg + ')' });
				jQuery('#intro-video').addClass('active');

				HomepageLoad.loadIntro = true;
			}
		}, false);
	}
}


//Video Upload Functions (for church)
var VideoUpload =
{
	r: '',
	token: '',

	init: function () {
		if (jQuery('#upload-expand').length > 0) {
			//Listen for the button click to expand the window
			jQuery('#upload-expand').click(function () {
				jQuery('#full-form').addClass('active');
				jQuery('#upload-widget').addClass('expanded');
				jQuery('#widget-intro').addClass('hidden');

				//Re-layout the items that are showing
				RelatedInfo.msnry.layout(); //Only activate after we have more than 3 boxes
			});

			//Listen for the button click to collapse the window
			jQuery('#upload-collapse').click(function () {
				jQuery('#full-form').removeClass('active');
				jQuery('#upload-widget').removeClass('expanded');
				jQuery('#widget-intro').removeClass('hidden');

				//Re-layout the items that are showing
				RelatedInfo.msnry.layout(); //Only activate after we have more than 3 boxes
			});
		}

		VideoUpload.r = new Resumable({
			target: '/wp-content/themes/striv/resumable.php',
			query: { upload_token: VideoUpload.token }
		});

		VideoUpload.r.assignBrowse(document.getElementById('resumable-browse'));

		VideoUpload.r.on('fileSuccess', function (file) {
			//console.debug(file);
		});
		VideoUpload.r.on('fileProgress', function (file) {

			var progress = file.progress();

			if (progress < 1) { //Upload is NOT done

				var progressPercent = Math.floor(Math.floor(progress * 100.0));


				jQuery('#progress-text').html(progressPercent + ' %');
				jQuery('#progress-bar').css({ width: progressPercent + '%' });

			} else { //Upload is done
				jQuery('#progress-bar').html('Please wait...');
				jQuery('#resumable-filename').val(file.fileName);
				jQuery('#progress-text').html(file.fileName);
				jQuery('#progress-text').css({ textAlign: 'left' });
			}

		});
		VideoUpload.r.on('fileAdded', function (file, event) {
			VideoUpload.r.upload();
			//console.debug(file, event);
		});
		VideoUpload.r.on('filesAdded', function (array) {
			//console.debug(array);
		});
		VideoUpload.r.on('fileRetry', function (file) {
			//console.debug(file);
		});
		VideoUpload.r.on('fileError', function (file, message) {
			//console.debug(file, message);
		});
		VideoUpload.r.on('uploadStart', function () {
			jQuery('#upload-progress').addClass('active');
			jQuery('#resumable-browse').addClass('active');
		});
		VideoUpload.r.on('complete', function () {
			//console.debug();
			jQuery('#upload-submit').addClass('complete');
			jQuery('#upload-progress').addClass('complete');
			jQuery('#resumable-browse').addClass('complete');
		});
		VideoUpload.r.on('progress', function () {
			//console.debug();
		});
		VideoUpload.r.on('error', function (message, file) {
			//console.debug(message, file);
			jQuery('#progress-text').html('Sorry, but your file could not be uploaded. Please try again');
			jQuery('#progress-text').css({ textAlign: 'left' });
			jQuery('#upload-submit').removeClass('active');
			jQuery('#resumable-browse').removeClass('active');
		});
		VideoUpload.r.on('pause', function () {
			//console.debug();
		});
		VideoUpload.r.on('cancel', function () {
			//console.debug();
		});
	}
}

var DashboardUtils = {
	_endpoint : "/wp-content/themes/striv/apis/video-upload/req_portal.php",
	grabStreamMeta : function(id, name, callback){
		jQuery.get(DashboardUtils._endpoint, {"endpoint": "channel/" + id, "method":"GET", "bust_cache":(new Date()).getTime()}, function(data){
			jQuery("#stream-config .warningmsg").remove();

			var toAdd = jQuery("#stream-meta-template").clone();
			var inps = toAdd.find("input");
			var o = JSON.parse(data);
			inps[0].value = o.config.publishing_point_primary;
			inps[1].value = o.config.stream_name;
			inps[2].value = o.config.login;
			inps[3].value = o.config.password;
			//inps[4].value = o.share_code.facebook;
			
			// add copy buttons
			for(var i = 0; i < inps.length; i++){
				var txt = inps[i];
				var p = jQuery(txt).parent();
				var b = jQuery("<button class='actionable'>Copy</button>");
				b.click(function(){
					var evt_p = jQuery(this).parent();
					navigator.clipboard.writeText(evt_p.find("input").val());
					jQuery(this).text("Copied!");
					setTimeout(function(){
						evt_p.find("button").text("Copy");
					}, 2000);
				});
				p.append(b);
			}
			var cb_func=(callback || (function(toAdd){
			toAdd.find("h3").text("Stream name: " + name);
			jQuery("#stream-config").append(toAdd.children());
			}));
			cb_func(toAdd);
		});
	},
	activateDropboxEmbeds : function(selector){
		var options = {
			// Shared link to Dropbox file
			link: "https://www.dropbox.com/sh/keptcjl08q3wsid/AACui966iXcXPbagCJ2py2L-a?dl=0",
			file: {
			  // Sets the zoom mode for embedded files. Defaults to 'best'.
			  zoom: "best" // or "fit"
			},
			folder: {
			  // Sets the view mode for embedded folders. Defaults to 'list'.
			  view: "grid", // "list" or "grid"
			  headerSize: "normal" // or "small"
			}
		  };

		var elems = document.querySelectorAll(selector);
		for(var i = 0; i < elems.length; i++){
			options.link = elems[i].href;
			
			var newitem = document.createElement("div");
			jQuery(newitem).css({"height":"800px"});
			jQuery(newitem).insertAfter(elems[i]);
			jQuery(elems[i]).remove();
			Dropbox.embed(options, newitem);
		}
	}
};

// Video upload for dashboard (not church)
var FineUpload =
{
	getTimestampFromSeconds:function(duration){
		var hours = Math.floor(duration / 3600);
		duration -= hours*3600;
		var minutes = Math.floor(duration / 60);
		duration -= minutes * 60;
		var seconds = Math.floor(duration);
		return FineUpload.padTime(hours) + ":" + FineUpload.padTime(minutes) + ":" + FineUpload.padTime(seconds);
	},

	padTime: function(val){
                var valStr = "" + val;
                if (valStr.length < 2){
                        return "0" + valStr;
                } else {
                        return valStr;
                }
        },

	timeString:function(seconds){
		seconds = Math.floor(seconds);
		var hours = Math.floor(seconds / 3600);
		seconds -= hours * 3600;
		var minutes = Math.floor(seconds / 60);
		seconds -= minutes*60;

		if (hours > 0){
			return hours + " hours, " + minutes + " minutes"; // + seconds + " seconds";
		} else if (minutes > 0) {
			return minutes + " minutes"; // + seconds + " seconds";
		} else {
			return seconds + " seconds";
		}
	},
	buildNiceTime: function(timestamp){
		return timestamp.toLocaleDateString() + " " + timestamp.toLocaleTimeString();
	},
	buildVideoEntry: function(opt){

		var title = opt.title || "Untitled Video";
		var description = opt.description || "";
		var timestamp = opt.timestamp || (new Date(0));
		var className = opt.className || "";
		var buttons = opt.buttons || jQuery("<span />");
		var label = opt.label || "Pending";
		var thumbnailLocation = opt.thumb || "";
		var timeString = opt.overrideTimeString || FineUpload.buildNiceTime(timestamp);
		var timeElementClass = (opt.overrideTimeString) ? "" : 'vdate';
		var viddockMessage = opt.durationString || "";
	
		var imageStyling = 'background-color:#888;';
		if (thumbnailLocation != ""){
			imageStyling = `background-image:url('` + thumbnailLocation + `');`;
		}
		
		var html = `<div class="inmavi warning `+className+`" >
                            <span class="vidcheck">
                            <input class="vidchbo" type="checkbox" style="visibility:hidden" />
                            </span>
                            <span class="vidthumb">
                            <div class="vthumb" style="` + imageStyling + `">
                            <span class="viddock">` + viddockMessage + `
                            </span>
                            </div>
                            </span>
                            <span class="vdetails">
                            <p class="vtitle unique" title="(` + label + `) ` + title + `">(` + label + `) ` + title + `</p>
                            <p class="vdesc" title="">` + description + `</p>
                            <p class="vdesc` + timeElementClass + `" title="">` + timeString + `</p>
                            <p class="unique buttons"></p>
                            </span>
                            </div><hr>`;
		var jQ = jQuery(html);
		if (typeof buttons != "undefined"){
			jQ.find(".unique.buttons").append(buttons);
		}
		return jQ;
	},
	getPendingVideos: function(callback){
		jQuery.ajax("https://xdf2jin1x1.execute-api.us-east-2.amazonaws.com/GetPendingVideos?channel_id=" + jQuery("#manage-videos").data("channelid"),
			{success: function(data){
				console.log(data);
				var obj = JSON.parse(data);
				return callback(obj);
			}
		});

	},
	displayPendingVideos: function(){
		FineUpload.getPendingVideos(function(vids){
			jQuery(".inmavi.pending").remove();
			for(var i = 0; i < vids.length; i++){
				if (!vids[i].in_progress){
					continue;
				}
				var stamp = vids[i].creation_stamp;
				if (stamp < 86400 * 20 * 365 * 1000){ stamp *= 1000;} // it's probably not in MS yet
				var timestamp = new Date(stamp);
				jQuery("#inmavi_container").prepend(FineUpload.buildVideoEntry({title:vids[i].title, description:vids[i].description, timestamp:timestamp, className:'pending', label:"Processing"}));
			}
			FineUpload.triggerEvent("pending.load", {"videos": vids});
		});
	},
	displayStandardVideos: function(){
		FineUpload.getStandardVideos(function(){
			
		});
	},
	getStandardVideos: function(){
		jQuery.ajax("/wp-content/themes/striv/apis/video-upload/mv-ajax.php", "");
	},
	handlers:[],
	addEventListener: function(evt, callback){
		switch(evt){
			case "archive.load":
			case "pending.load":
			case "standard.load":
				FineUpload.handlers.push({evt: evt, callback:callback});
				return true;
			break;
			default:
				throw Error ("This is not a valid event type");
			break;
		}
		return false;
	},
	triggerEvent: function(evt, data){
		for(var i = 0; i < FineUpload.handlers.length; i++){
			var e = FineUpload.handlers[i];
			if (e.evt == evt){
				e.callback(data);
			}
		}
	},
	uploader: '',
	file_id: -1,
	timeout: null,
	progressPredict: { position:0, values:[], filter:0},
	init: function () {
		
		function displayStandardVideos(e){
			e.forEach(function(a){
			


					var editBtn = jQuery("<button class='vfocus'>Edit</button>");
					z.on("click", function(e){
						manage_videos.focus(e.target);
					});

					var downloadBtn = jQuery("<button class='vid-download'>Download</button>");
					buttons = [editBtn, downloadBtn];


					var elem = FineUpload.buildVideoEntry({
						title:a.video_title, 
						description:a.video_description, 
						timestamp:(new Date(a.creation_date)).toLocaleString(), 
						durationString:a.duration,
						className:'', 
						buttons:buttons, 
						thumb:a.thumbnail, 
						label:"", 
						overrideTimeString:""
					});
					jQuery("#inmavi_container").append(elem);
					manage_videos.setDownloadEvent(elem);
			});

		}

		function displayArchiving(e, f){
			console.log(e);
			jQuery(".inmavi.archive").remove();


			// filter out small videos by day??
			for(var i = 0; i < e.videos.length; i++){
				var v = e.videos[i];
				var timestamp = v.key.split(".")[0].split("_")[0];
				var dat = new Date(timestamp*1000);
				e.videos[i]._dayString = dat.toDateString();
			}

			var groupBy = function(xs, key) {
				  return xs.reduce(function(rv, x) {
				      (rv[x[key]] = rv[x[key]] || []).push(x);
				      return rv;
				    }, {});
			};

			var groupVideos = groupBy(e.videos, "_dayString");

			var groupCollections = Object.values(groupVideos);

			var newVideos = groupCollections.map(function (videoArray) {
				return videoArray.reduce(function(prev, current) {
					    return (prev.length > current.length) ? prev : current
				});
			});

			var previousVideos = {};
//			for(var i = 0; i < e.videos.length; i++){
			for(var i = 0; i < newVideos.length; i++){			

				// if video has already been entered into query system, don't show it here
				var search_query = newVideos[i].key.split(".")[0]; // e.videos[i].key.split
				var found = false;
				for (var j = 0; j < f.videos.length; j++){
					if (f.videos[j].key.indexOf(search_query) !== -1){
						found = true;
					}
				}
				if (found){
					continue;
				}
				var v = newVideos[i]; //e.videos[i];
				var buttons = [];
				let fname=v.key;
				if (v.size < 100000000){
					continue;
				}

				// filter out duplicates from the duplicating recordings
				
				var channelID = v.key.split(".")[0].split("_")[1];
				var timestamp = v.key.split(".")[0].split("_")[0];
				v.timestamp = timestamp;
				const BYTES_PER_SECOND = 600000; // estimated, high end
				var lastVideo = previousVideos[channelID] || {key:'0_' + channelID + ".mp4", size: 0, timestamp:0};
				var expectedEnd = (lastVideo.size / BYTES_PER_SECOND) * 0.9 + (lastVideo.timestamp*1);
				if (expectedEnd > timestamp){
					continue;
				}

				previousVideos[channelID] = v;


				//(v.size < 5000000000)
				var btn = jQuery("<button>Publish</button>");
				btn.on("click", function(){
					jQuery(".archive-list .video[data-fname='"+fname+"'] .transfer").click();
				});
				buttons.push(btn);


				var btn_download = jQuery("<button>Download</button>");
				btn_download.on("click", function(){
					jQuery(".archive-list .video[data-fname='"+fname+"'] .download")[0].click();
				});
				buttons.push(btn_download);
				
                                var stamp = v.key.split("_")[0];
                                if (stamp < 86400 * 20 * 365 * 1000){ stamp *= 1000;} // it's probably not in MS yet
                                var timestamp = new Date(stamp);

				var imageUrl = null;
				if (timestamp.getTime() > 1633960951000){ // thumbnail generation now
					var imageUrl = 'https://striv-archiving.s3.amazonaws.com/' + v.key.replace(".mp4", ".png");
				}

				var durationString = "";
				if (v.length){
					durationString = FineUpload.getTimestampFromSeconds(v.length);
				}

                                jQuery("#inmavi_container").prepend(FineUpload.buildVideoEntry({title:"Auto Archive", description:"Auto archive started at " + FineUpload.buildNiceTime(timestamp), timestamp:timestamp, durationString:durationString, className:'archive', buttons:buttons, thumb:imageUrl, label:"Unpublished", overrideTimeString:"This video will be deleted at " + FineUpload.buildNiceTime(new Date(timestamp.getTime() + (1000 * 3600 * 24 * 7)))}));

			}
		}
		
		// to call displayArchiving, we need the result of two separate ajax calls. Await them here...?
		var archLoad = null;
		var pendLoad = null;
		var standardLoad = null;
		function tryPendDisplay(){
			if (window.location.href.indexOf("beta") == -1){
				if (archLoad != null && pendLoad != null){
					displayArchiving(archLoad, pendLoad);
				}
			} else {
				if (archLoad && pendLoad && standardLoad){
					// render
					displayStandardVideos(standardLoad);
					displayArchiving(archLoad, pendLoad);
				}
			}
		}
		FineUpload.addEventListener("archive.load", function(e){
			archLoad = e;
			tryPendDisplay();
		});
		FineUpload.addEventListener("pending.load", function(e){
			pendLoad = e;
			tryPendDisplay();
		});
		FineUpload.addEventListener("standard.load", function(e){
			standardLoad = e;
			tryPendDisplay();
		});
		FineUpload.displayPendingVideos();
		var observer = new MutationObserver(function (mutations) {
			jQuery("#upload-help-message").css("display", jQuery("#upload-widget").css("display"));
		});
	
		var target = document.getElementById('upload-widget');
		observer.observe(target, { attributes: true, attributeFilter: ['style'] });
		if (document.getElementById("fineUploader") == null) {
			return;
		}
		var dragAndDropModule = new qq.DragAndDrop({
			dropZoneElements: document.querySelectorAll('#upload-form .uploaddropzone, .vid-upload-col'),
			classes: {
				dropActive: "uploadDropping"
			},
			callbacks: {
				processingDroppedFilesComplete: function (files, dropTarget) {
					//TODO: hide spinner/processing graphic
					if (jQuery("#upload-widget").css("display") == "none") { jQuery("a[rel='upload-widget']")[0].click(); }
					FineUpload.uploader.addFiles(files); //this submits the dropped files to Fine Uploader
				}
			}
		});
		FineUpload.uploader = new qq.s3.FineUploaderBasic({
			element: document.getElementById("fineUploader"),
			request: {
				endpoint: "https://striv-ondemand.s3.amazonaws.com",
				accessKey: "AKIAJ6CHSTUOAZZ2D7ZA"
			},
			retry: {
				enableAuto: true
			},
			chunking: {
				enabled: true
			},
			resume: {
				enabled: true
			},
			signature: {
				endpoint: "/wp-content/themes/striv/apis/video-upload/sign-endpoint.php"
			},
			uploadSuccess: {
				endpoint: "/wp-content/themes/striv/apis/video-upload/response_code200.php"
			},
			validation: {
				sizeLimit: 5300000000
			},
			objectProperties: {
				key: "uuid"
			},
			callbacks: {
				onSubmitted: function (id, name) {
					jQuery('#upload-progress').addClass('active');
					/*$('resumable-browse').addClassName('active');*/
				},
				onError: function (id, name, errorReason, req) {
					jQuery(".uploadstatus").html("Error uploading to new server");
					jQuery(".uploadmessage").html(errorReason);
				},
				onComplete: function () {
					jQuery(".uploadstatus").html("Awaiting user publish");
					jQuery("#uploadform button").css("display", "unset");
					jQuery('#progress-bar').css({ width: "100%" });

					jQuery('#upload-submit').addClass('complete');
					jQuery("#upload-progress .loading-message").text("Upload Complete");
					jQuery("#upload-meta-save").text("Publish").removeClass("disabled");
				},
				onProgress: function (id, name, bytesDone, bytesTotal) {
					var progress = (bytesDone / bytesTotal);
					var progObj = {time:(new Date()).getTime(), prog:bytesDone};
					var superProgress = FineUpload.progressPredict; //position,values

					if ((superProgress.filter = (superProgress.filter + 1)%8) == 0){
						
					
						superProgress.values[superProgress.position] = progObj;
						superProgress.position++;

						const COUNT_RANGE = 6;
						if (superProgress.position > COUNT_RANGE + 1){
							delete superProgress.values[superProgress.position-COUNT_RANGE-2];
						
	
							var weighted_sum = 0;
							var weighted_avg = 0;
							for(var i = superProgress.position-COUNT_RANGE+1; i < superProgress.position; i++){
								var coef = 1;
								weighted_sum += coef;
		
								var elapsed = (superProgress.values[i].time - superProgress.values[i-1].time);
								var completed = (superProgress.values[i].prog - superProgress.values[i-1].prog);
								weighted_avg += coef * (completed / elapsed);
		
								coef++;
							}
	
							var speed = weighted_avg / weighted_sum;
							var projected_seconds = (bytesTotal - bytesDone) / speed;
							jQuery(".uploadstatus").show().text(FineUpload.timeString(projected_seconds / 1000) + " remaining");
						}
					}


					if (progress < 1) { //Upload is NOT done
						var progressPercent = Math.floor(progress * 100.0);
						var morePrecisionPercent = Math.floor(progress * 1000) / 10;
						jQuery('#progress-bar').css({ width: morePrecisionPercent + '%' });
						jQuery("#upload-progress .loading-message").text("Uploading " + progressPercent + "%");
					} else { //Upload is done
						jQuery("#upload-submit").show();
						jQuery("#upload-progress .options").hide();
						jQuery("#progress-bar").css({width: "100%"});

					}
				}
			}
		});

		jQuery("#publish-delay").click(function (e) {
			jQuery(".publishcontainer.hides").toggle();
		});

		jQuery("#uploadform .upload-meta").on("change keyup", function(e){
			jQuery("#upload-meta-save.disabled").removeClass("disabled");
		});



		jQuery("#upload-meta-save").click(function (e) {
			jQuery("#upload-meta-save").addClass("disabled");
			var intendedName = jQuery("#vid-name").val();
			var intendedDesc = jQuery("#vid-shortDescription").val();
			if (intendedName == "") {
				alert("Sorry, you seem to have forgotten a title for this video! Please be sure to set one.");
				return;
			}

			var name = FineUpload.uploader.getName(FineUpload.file_id);
			var ext = name.substring(name.lastIndexOf('.'));
			/*jQuery("#vid-name, #vid-shortDescription, #uploadform .publishcontainer").css("display", "none");*/


			if (FineUpload.timeout != null) {
				window.clearTimeout(FineUpload.timeout);
				FineUpload.timeout = null;
			}

			var timepieces = jQuery(".time_component").map(function (a, b) { return this.value; });
			var timestr = timepieces[0] + ":" + timepieces[1] + " " + timepieces[2];
			/*jQuery("#upload-submit").addClass("complete").addClass("loading");
			jQuery("#upload-submit").html("Waiting");*/
			jQuery(".uploadstatus").html("Processing Video");
			jQuery(".uploadmessage").html("The server is processing the video.");

			var endpoint = "/wp-content/themes/striv/apis/video-upload/process-video.php";
			var file_size = FineUpload.uploader.getSize(FineUpload.file_id);
			if (file_size > 1.5 * Math.pow(10, 9) || window.location.search.indexOf("forceAWS") != -1){

			}
			endpoint = "https://xdf2jin1x1.execute-api.us-east-2.amazonaws.com/InsertVideoMeta";
				
			jQuery.ajax(endpoint,
				{
					method: "POST",
					async: true,
					success: function () {
						
						var checkStatus = function (c) {
							jQuery.ajax({
								url: '//striv.tv/wp-content/themes/striv/apis/video-upload/check.php?video_id=' + FineUpload.uploader.getUuid(FineUpload.file_id) + ext + "&nocache=" + Date.now(),
								type: 'GET',
								error: function () {
									/**/
								},
								success: function (data) {
									console.log(data);
									var obj = JSON.parse(data);
									if (obj.finished) {
										jQuery(".uploadstatus").html("Upload Complete!");
										jQuery(".uploadmessage").html("The video was integrated successfully.");
									} else {
										if (c > 240) {
											jQuery(".uploadstatus").html("Integration failed");
											jQuery(".uploadmessage").html("Integration with servers failed. Consider refreshing and trying again.");
										} else {
											jQuery(".uploadstatus").html("Processing Video (" + Math.floor(c/4) + ")");
											if (c % 8 == 0) {
												jQuery.get("//striv.tv/wp-content/themes/striv/apis/video-upload/retry.php",
													null, function (e) { console.log(e); });
											}
											FineUpload.timeout = window.setTimeout(function () { checkStatus(c + 1) }, 10000);
										}
									}
								}
							});
						};
						checkStatus(1);
						},
				data: {
					"vid-title": intendedName,
					"vid-description": intendedDesc,
					"vid-package": document.getElementById("vid-package").value,
					"vid-key": FineUpload.uploader.getUuid(FineUpload.file_id) + ext,
					"pub-delay": jQuery("#publish-delay").is(":checked"),
					"pub-time": timestr,
					"pub-date": jQuery("#pubdate").val(),
					"channel-id": jQuery("#manage-videos").data("channelid"),
					"size": file_size
				},
				error:function(){
					jQuery(".uploadstatus").html("Processing failed");
					jQuery(".uploadmessage").html("Upload server at capacity. Please try again later.");
				}
			});
		if (jQuery(this).text() == "Publish"){
			jQuery("#upload-progress .options .cancel").click();
			jQuery(this).text("Save");
			jQuery("a[rel='manage-videos']").click();
			setTimeout(function() {
		                FineUpload.displayPendingVideos();
			}, 2500);
		}
	});
	jQuery("#upload-progress .options .cancel, #upload-submit").on("click", function(){	
		jQuery("#publish-delay").attr("checked", false);
		jQuery("#upload-submit").removeClass("complete");
		jQuery("#upload-progress").removeClass("active complete");
		jQuery("#progress-bar").css("width", "0%");
		jQuery("#progress-bar").html('');
		jQuery("#vid-shortDescription").val('');
		jQuery("#vid-name, #vid-shortDescription").css("display", "");
		jQuery("#uploadform .publishcontainer").not(".hides").css("display", "");
		jQuery("#vid-name").val('');
		//jQuery("#uploadform button").css("display", "none");
					var c = document.getElementById("uploadform").children;
		c[1].style.display = "none";
		c[0].style.display = "unset";
		document.getElementById("uploadform").style.width = "";
		FineUpload.uploader.cancelAll();
	});
	
	jQuery("#upload-progress .options .pause").on("click", function(){
		jQuery("#upload-progress .options .pause").hide();
		jQuery("#upload-progress .options .continue").show();
		FineUpload.uploader.pauseUpload(FineUpload.file_id);
		jQuery("#upload-progress .loading-gear").addClass("pause");
	});
	jQuery("#upload-progress .options .continue").on("click", function(){
		jQuery("#upload-progress .options .pause").show();
		jQuery("#upload-progress .options .continue").hide();
		FineUpload.uploader.continueUpload(FineUpload.file_id);
		jQuery("#upload-progress .loading-gear.pause").removeClass('pause');
	});
		jQuery("#upload-file").change(function (e) {
			var e = document.getElementById("upload-file");
		for (var i = 0; i < e.files.length; i++) {
			var typ = e.files[i].type;
			if (typ.indexOf("video/") == -1) {
				alert("The chosen file is not a video format.");
				return;
			} else {
				FineUpload.uploader.addFiles(e.files[i]);
			}
		}
		var elems = FineUpload.uploader.getUploads();
		FineUpload.file_id = elems[elems.length - 1].id;
		var c = document.getElementById("uploadform").children;
		c[0].style.display = "none";
		c[1].style.display = "unset";
		document.getElementById("vid-name").value = unescape(FineUpload.uploader.getName(FineUpload.file_id).split('.')[0]);
		document.getElementById("uploadform").style.width = "800px";
		jQuery(".uploadmessage").html("Remember to submit this form or your video will not upload successfully.");
		jQuery(".uploadstatus").html("Pending");
			var file_size = FineUpload.uploader.getSize(FineUpload.file_id);
		
			if (jQuery("#upload-widget").css("display") == "none") { jQuery("a[rel='upload-widget']")[0].click(); }
	});

	}
}

// Video upload for dashboard (not church)
var FineUpload2 =
{
	getTimestampFromSeconds:function(duration){
		var hours = Math.floor(duration / 3600);
		duration -= hours*3600;
		var minutes = Math.floor(duration / 60);
		duration -= minutes * 60;
		var seconds = Math.floor(duration);
		return FineUpload2.padTime(hours) + ":" + FineUpload2.padTime(minutes) + ":" + FineUpload2.padTime(seconds);
	},

	padTime: function(val){
                var valStr = "" + val;
                if (valStr.length < 2){
                        return "0" + valStr;
                } else {
                        return valStr;
                }
        },

	timeString:function(seconds){
		seconds = Math.floor(seconds);
		var hours = Math.floor(seconds / 3600);
		seconds -= hours * 3600;
		var minutes = Math.floor(seconds / 60);
		seconds -= minutes*60;

		if (hours > 0){
			return hours + " hours, " + minutes + " minutes"; // + seconds + " seconds";
		} else if (minutes > 0) {
			return minutes + " minutes"; // + seconds + " seconds";
		} else {
			return seconds + " seconds";
		}
	},
	buildNiceTime: function(timestamp){
		return timestamp.toLocaleDateString() + " " + timestamp.toLocaleTimeString();
	},
	buildVideoEntry: function(opt){

		var title = opt.title || "Untitled Video";
		var description = opt.description || "";
		var timestamp = opt.timestamp || (new Date(0));
		var className = opt.className || "";
		var buttons = opt.buttons || jQuery("<span />");
		var label = opt.label || "Pending";
		var thumbnailLocation = opt.thumb || "";
		var timeString = opt.overrideTimeString || FineUpload2.buildNiceTime(timestamp);
		var timeElementClass = (opt.overrideTimeString) ? "" : 'vdate';
		var viddockMessage = opt.durationString || "";
	
		var imageStyling = 'background-color:#888;';
		if (thumbnailLocation != ""){
			imageStyling = `background-image:url('` + thumbnailLocation + `');`;
		}
		
		var html = `<div class="inmavi warning `+className+`" >
                            <span class="vidcheck">
                            <input class="vidchbo" type="checkbox" style="visibility:hidden" />
                            </span>
                            <span class="vidthumb">
                            <div class="vthumb" style="` + imageStyling + `">
                            <span class="viddock">` + viddockMessage + `
                            </span>
                            </div>
                            </span>
                            <span class="vdetails">
                            <p class="vtitle unique" title="(` + label + `) ` + title + `">(` + label + `) ` + title + `</p>
                            <p class="vdesc" title="">` + description + `</p>
                            <p class="vdesc` + timeElementClass + `" title="">` + timeString + `</p>
                            <p class="unique buttons"></p>
                            </span>
                            </div><hr>`;
		var jQ = jQuery(html);
		if (typeof buttons != "undefined"){
			jQ.find(".unique.buttons").append(buttons);
		}
		return jQ;
	},
	getPendingVideos: function(callback){
		jQuery.ajax("https://xdf2jin1x1.execute-api.us-east-2.amazonaws.com/GetPendingVideos?channel_id=" + jQuery("#manage-videos").data("channelid"),
			{success: function(data){
				console.log(data);
				var obj = JSON.parse(data);
				return callback(obj);
			}
		});

	},
	displayPendingVideos: function(){
		FineUpload2.getPendingVideos(function(vids){
			jQuery(".inmavi.pending").remove();
			for(var i = 0; i < vids.length; i++){
				if (!vids[i].in_progress){
					continue;
				}
				var stamp = vids[i].creation_stamp;
				if (stamp < 86400 * 20 * 365 * 1000){ stamp *= 1000;} // it's probably not in MS yet
				var timestamp = new Date(stamp);
				jQuery("#inmavi_container").prepend(FineUpload2.buildVideoEntry({title:vids[i].title, description:vids[i].description, timestamp:timestamp, className:'pending', label:"Processing"}));
			}
			FineUpload2.triggerEvent("pending.load", {"videos": vids});
		});
	},
	displayStandardVideos: function(){
		FineUpload2.getStandardVideos(function(){
			
		});
	},
	getStandardVideos: function(){
		jQuery.ajax("/wp-content/themes/striv/apis/video-upload/mv-ajax.php", "");
	},
	handlers:[],
	addEventListener: function(evt, callback){
		switch(evt){
			case "archive.load":
			case "pending.load":
			case "standard.load":
			case "video.new":
				FineUpload2.handlers.push({evt: evt, callback:callback});
				return true;
			break;
			default:
				throw Error ("This is not a valid event type");
			break;
		}
		return false;
	},
	triggerEvent: function(evt, data){
		for(var i = 0; i < FineUpload2.handlers.length; i++){
			var e = FineUpload2.handlers[i];
			if (e.evt == evt){
				e.callback(data);
			}
		}
	},
	uploader: '',
	file_id: -1,
	timeout: null,
	progressPredict: { position:0, values:[], filter:0},
	init: function () {
		
		function displayStandardVideos(e){
			e.forEach(function(a){
			


					var editBtn = jQuery("<button class='vfocus'>Edit</button>");
					z.on("click", function(e){
						manage_videos.focus(e.target);
					});

					var downloadBtn = jQuery("<button class='vid-download'>Download</button>");
					buttons = [editBtn, downloadBtn];


					var elem = FineUpload2.buildVideoEntry({
						title:a.video_title, 
						description:a.video_description, 
						timestamp:(new Date(a.creation_date)).toLocaleString(), 
						durationString:a.duration,
						className:'', 
						buttons:buttons, 
						thumb:a.thumbnail, 
						label:"", 
						overrideTimeString:""
					});
					jQuery("#inmavi_container").append(elem);
					manage_videos.setDownloadEvent(elem);
			});

		}

		function displayArchiving(e, f){
			console.log(e);
			jQuery(".inmavi.archive").remove();


			// filter out small videos by day??
			for(var i = 0; i < e.videos.length; i++){
				var v = e.videos[i];
				var timestamp = v.key.split(".")[0].split("_")[0];
				var dat = new Date(timestamp*1000);
				e.videos[i]._dayString = dat.toDateString();
			}

			var groupBy = function(xs, key) {
				  return xs.reduce(function(rv, x) {
				      (rv[x[key]] = rv[x[key]] || []).push(x);
				      return rv;
				    }, {});
			};

			var groupVideos = groupBy(e.videos, "_dayString");

			var groupCollections = Object.values(groupVideos);

			var newVideos = groupCollections.map(function (videoArray) {
				return videoArray.reduce(function(prev, current) {
					    return (prev.length > current.length) ? prev : current
				});
			});

			var previousVideos = {};
//			for(var i = 0; i < e.videos.length; i++){
			for(var i = 0; i < newVideos.length; i++){			

				// if video has already been entered into query system, don't show it here
				var search_query = newVideos[i].key.split(".")[0]; // e.videos[i].key.split
				var found = false;
				for (var j = 0; j < f.videos.length; j++){
					if (f.videos[j].key.indexOf(search_query) !== -1){
						found = true;
					}
				}
				if (found){
					continue;
				}
				var v = newVideos[i]; //e.videos[i];
				var buttons = [];
				let fname=v.key;
				if (v.size < 100000000){
					continue;
				}

				// filter out duplicates from the duplicating recordings
				
				var channelID = v.key.split(".")[0].split("_")[1];
				var timestamp = v.key.split(".")[0].split("_")[0];
				v.timestamp = timestamp;
				const BYTES_PER_SECOND = 600000; // estimated, high end
				var lastVideo = previousVideos[channelID] || {key:'0_' + channelID + ".mp4", size: 0, timestamp:0};
				var expectedEnd = (lastVideo.size / BYTES_PER_SECOND) * 0.9 + (lastVideo.timestamp*1);
				if (expectedEnd > timestamp){
					continue;
				}

				previousVideos[channelID] = v;


				//(v.size < 5000000000)
				var btn = jQuery("<button>Publish</button>");
				btn.on("click", function(){
					jQuery(".archive-list .video[data-fname='"+fname+"'] .transfer").click();
				});
				buttons.push(btn);


				var btn_download = jQuery("<button>Download</button>");
				btn_download.on("click", function(){
					jQuery(".archive-list .video[data-fname='"+fname+"'] .download")[0].click();
				});
				buttons.push(btn_download);
				
                                var stamp = v.key.split("_")[0];
                                if (stamp < 86400 * 20 * 365 * 1000){ stamp *= 1000;} // it's probably not in MS yet
                                var timestamp = new Date(stamp);

				var imageUrl = null;
				if (timestamp.getTime() > 1633960951000){ // thumbnail generation now
					var imageUrl = 'https://striv-archiving.s3.amazonaws.com/' + v.key.replace(".mp4", ".png");
				}

				var durationString = "";
				if (v.length){
					durationString = FineUpload2.getTimestampFromSeconds(v.length);
				}

                                jQuery("#inmavi_container").prepend(FineUpload2.buildVideoEntry({title:"Auto Archive", description:"Auto archive started at " + FineUpload2.buildNiceTime(timestamp), timestamp:timestamp, durationString:durationString, className:'archive', buttons:buttons, thumb:imageUrl, label:"Unpublished", overrideTimeString:"This video will be deleted at " + FineUpload2.buildNiceTime(new Date(timestamp.getTime() + (1000 * 3600 * 24 * 7)))}));

			}
		}
		
		// to call displayArchiving, we need the result of two separate ajax calls. Await them here...?
		var archLoad = null;
		var pendLoad = null;
		var standardLoad = null;
		function tryPendDisplay(){
			if (window.location.href.indexOf("beta") == -1){
				if (archLoad != null && pendLoad != null){
					displayArchiving(archLoad, pendLoad);
				}
			} else {
				if (archLoad && pendLoad && standardLoad){
					// render
					displayStandardVideos(standardLoad);
					displayArchiving(archLoad, pendLoad);
				}
			}
		}
		FineUpload2.addEventListener("archive.load", function(e){
			archLoad = e;
			tryPendDisplay();
		});
		FineUpload2.addEventListener("pending.load", function(e){
			pendLoad = e;
			tryPendDisplay();
		});
		FineUpload2.addEventListener("standard.load", function(e){
			standardLoad = e;
			tryPendDisplay();
		});
		FineUpload2.displayPendingVideos();
		var observer = new MutationObserver(function (mutations) {
			jQuery("#upload-help-message").css("display", jQuery("#upload-widget").css("display"));
		});
	
		var target = document.getElementById('upload-widget');
		observer.observe(target, { attributes: true, attributeFilter: ['style'] });
		if (document.getElementById("fineUploader") == null) {
			return;
		}
		var dragAndDropModule = new qq.DragAndDrop({
			dropZoneElements: document.querySelectorAll('#upload-form, .vid-upload-col'),
			classes: {
				dropActive: "uploadDropping"
			},
			callbacks: {
				processingDroppedFilesComplete: function (files, dropTarget) {
					//TODO: hide spinner/processing graphic
					//if (jQuery("#upload-widget").css("display") == "none") { jQuery("a[rel='upload-widget']")[0].click(); }
					FineUpload2.uploader.addFiles(files); //this submits the dropped files to Fine Uploader
					//for(var i = 0; i < files.length; i++){ initializeUploadUI(files[i]); }
				}
			}
		});
		var fileIDLookup = [];
		FineUpload2.fileIDLookup = fileIDLookup;

		window.onbeforeunload = function(){
			var allDone = true;
			fileIDLookup.forEach(function(x){
				if (!x.resolved){ 
					allDone = false;
				}
			});
			if (allDone){
				return undefined;
			} else {
				return true;
			}
		};

		FineUpload2.uploader = new qq.s3.FineUploaderBasic({
			element: document.getElementById("fineUploader"),
			request: {
				endpoint: "https://striv-ondemand.s3.amazonaws.com",
				accessKey: "AKIAJ6CHSTUOAZZ2D7ZA"
			},
			retry: {
				enableAuto: true
			},
			chunking: {
				enabled: true
			},
			resume: {
				enabled: true
			},
			signature: {
				endpoint: "/wp-content/themes/striv/apis/video-upload/sign-endpoint.php"
			},
			uploadSuccess: {
				endpoint: "/wp-content/themes/striv/apis/video-upload/response_code200.php"
			},
			validation: {
				sizeLimit: 5300000000
			},
			objectProperties: {
				key: "uuid"
			},
			callbacks: {
				onUpload: function (id, name) {
					if (!fileIDLookup[id]){ 
						FineUpload2.initializeUploadUI(FineUpload2.uploader.getUploads({id: id}));
					return; 
					}

					
					fileIDLookup[id].newUI.find('.progress-bar').addClass('active');
					/*$('resumable-browse').addClassName('active');*/
				},
				onError: function (id, name, errorReason, req) {
					if (!fileIDLookup[id]){ return; };

					fileIDLookup[id].newUI.find('.statuses .head').text("Error uploading to the server");
					fileIDLookup[id].newUI.find('.statuses .advice').text(errorReason);
					fileIDLookup[id].resolved = true;
				},
				onComplete: function (id) {
					if (!fileIDLookup[id]){ return; };

					fileIDLookup[id].newUI.find('.statuses .head').text("Upload Complete");
					fileIDLookup[id].newUI.find('.statuses .advice').text('The server is processing the video file.');
					fileIDLookup[id].newUI.find(".options").hide();


					setTimeout(function(){
						fileIDLookup[id].newUI.find(".action-btn.meta-save").hide();
					}, 1000 * 60 * 10); //  after 10 minutes, this form probably won't work

					//jQuery("#uploadform button").css("display", "unset");
					//jQuery('#progress-bar').css({ width: "100%" });

					//jQuery('#upload-submit').addClass('complete');
					//jQuery("#upload-progress .loading-message").text("Upload Complete");
					//jQuery("#upload-meta-save").text("Publish").removeClass("disabled");
				},
				onProgress: function (id, name, bytesDone, bytesTotal) {
					if (!fileIDLookup[id]){ return; }

					var progress = (bytesDone / bytesTotal);
					var progObj = {time:(new Date()).getTime(), prog:bytesDone};
					var superProgress = fileIDLookup[id].superProgress;//FineUpload2.progressPredict; //position,values

					if ((superProgress.filter = (superProgress.filter + 1)%8) == 0){
						
					
						superProgress.values[superProgress.position] = progObj;
						superProgress.position++;

						const COUNT_RANGE = 6;
						if (superProgress.position > COUNT_RANGE + 1){
							delete superProgress.values[superProgress.position-COUNT_RANGE-2];
						
	
							var weighted_sum = 0;
							var weighted_avg = 0;
							for(var i = superProgress.position-COUNT_RANGE+1; i < superProgress.position; i++){
								var coef = 1;
								weighted_sum += coef;
		
								var elapsed = (superProgress.values[i].time - superProgress.values[i-1].time);
								var completed = (superProgress.values[i].prog - superProgress.values[i-1].prog);
								weighted_avg += coef * (completed / elapsed);
		
								coef++;
							}
	
							var speed = weighted_avg / weighted_sum;
							var projected_seconds = (bytesTotal - bytesDone) / speed;
							fileIDLookup[id].newUI.find(".statuses .time").show().text(FineUpload2.timeString(projected_seconds / 1000) + " remaining");
						}
					}


					if (progress < 1) { //Upload is NOT done
						var progressPercent = Math.floor(progress * 100.0);
						var morePrecisionPercent = Math.floor(progress * 1000) / 10;
						fileIDLookup[id].newUI.find('.progress-bar').css({ width: morePrecisionPercent + '%' });
						//jQuery("#upload-progress .loading-message").text("Uploading " + progressPercent + "%");
					} else { //Upload is done
						fileIDLookup[id].newUI.find(".meta-save").show();
						//jQuery("#upload-progress .options").hide();
						fileIDLookup[id].newUI.find('.progress-bar').css({width: "100%"});

					}
				}
			}
		});


		


		function initializeUploadUI(fineObj){

			FineUpload2.triggerEvent("video.new", null);

//			var fineObj = FineUpload2.uploader.getUploads(vidFile)[0];

			var newUI = jQuery(".upload-modal .upload-card.template").clone();
			newUI.removeClass("template");
			jQuery(".upload-modal .cards").append(newUI);
			
			var file_id = fineObj.id;
			var name = fineObj.name;
			var ext = name.substring(name.lastIndexOf('.'));
			var file_size = fineObj.size;
			var uuid = fineObj.uuid;

			newUI.find(".publish-delay").click(function (e) {
				newUI.find(".publishcontainer.hides").toggle();
			});
			newUI.find(".vid-name").val(unescape(name));
			newUI.find(".loading-title").text(newUI.find(".vid-name").val());

			newUI.find(".vid-name").on("keyup change", function(){
				newUI.find(".loading-title").text(newUI.find(".vid-name").val());
			});


			//newUI.find(".uploadform").style.width = "800px";
			newUI.find(".advice").html("Remember to submit this form or your video will not upload successfully.");
			newUI.find(".head").html("Pending");


			fileIDLookup[file_id] = { fineObj: fineObj, resolved: false, newUI: newUI, superProgress: { position:0, values:[], filter:0} };

			var FU = FineUpload2.uploader;
			newUI.find(".card-upper").click(function(e){
				newUI.toggleClass("open").toggleClass("closed");
			});

			newUI.find(".card-upper .options").click(function(e){
				e.stopPropagation();
			});

			newUI.find(".options .pause").click(function(){
				FU.pauseUpload(file_id);
				newUI.toggleClass("paused").toggleClass("active");
				newUI.find(".advice").text("This upload is paused.");
				newUI.find(".head").text("Paused");
			});

			newUI.find(".options .continue").click(function(){
				FU.continueUpload(file_id);
				newUI.toggleClass("paused").toggleClass("active");
				newUI.find(".advice").text("This video is uploading.");
				newUI.find(".head").text("Uploading");
			});

			newUI.find(".options .cancel").click(function(){
				fileIDLookup[file_id].resolved = true;
				FU.cancel(file_id);

				newUI.addClass("canceled");
				newUI.find(".advice").text("This upload has been canceled");
				newUI.find(".time").text("");
				newUI.find(".head").text("Cancelled");
				newUI.find(".settings input, .settings textarea").attr("disabled", "disabled");
				newUI.find(".meta-save").hide();
			});
			newUI.find(".settings input, .settings textarea").on("change keyup", function(e){
				newUI.find(".meta-save.disabled").removeClass("disabled");
			});

		newUI.find(".meta-save").click(function(){
			newUI.find(".meta-save").addClass("disabled");
			var intendedName = newUI.find(".vid-name").val();
			var intendedDesc = newUI.find(".vid-shortDescription").val();
			if (intendedName == "") {
				alert("Sorry, you seem to have forgotten a title for this video! Please be sure to set one.");
				return;
			}

			/*jQuery("#vid-name, #vid-shortDescription, #uploadform .publishcontainer").css("display", "none");*/


			if (FineUpload2.timeout != null) {
				window.clearTimeout(FineUpload2.timeout);
				FineUpload2.timeout = null;
			}

			var timepieces = newUI.find(".time_component").map(function (a, b) { return this.value; });
			var timestr = timepieces[0] + ":" + timepieces[1] + " " + timepieces[2];
			/*jQuery("#upload-submit").addClass("complete").addClass("loading");
			jQuery("#upload-submit").html("Waiting");*/
			newUI.find(".statuses .head").html("Processing Video");
			newUI.find(".statuses .advice").html("The server is processing the video.");

			var endpoint = "/wp-content/themes/striv/apis/video-upload/process-video.php";
			endpoint = "https://xdf2jin1x1.execute-api.us-east-2.amazonaws.com/InsertVideoMeta";
				
			jQuery.ajax(endpoint,
				{
					method: "POST",
					async: true,
					success: function () {
						/*
						var checkStatus = function (c) {
							jQuery.ajax({
								url: '//striv.tv/wp-content/themes/striv/apis/video-upload/check.php?video_id=' + uuid + ext + "&nocache=" + Date.now(),
								type: 'GET',
								error: function () {
									
								},
								success: function (data) {
									console.log(data);
									var obj = JSON.parse(data);
									if (obj.finished) {
										newUI.find(".statuses .head").html("Upload Complete!");
										newUI.find(".statuses .advice").html("The video was integrated successfully.");
									} else {
										if (c > 240) {
											newUI.find(".statuses .head").html("Integration failed");
											newUI.find(".statuses .advice").html("Integration with servers failed. Consider refreshing and trying again.");
										} else {
											newUI.find(".statuses .head").html("Processing Video (" + Math.floor(c/4) + ")");
											if (c % 8 == 0) {
												jQuery.get("//striv.tv/wp-content/themes/striv/apis/video-upload/retry.php",
													null, function (e) { console.log(e); });
											}
											FineUpload2.timeout = window.setTimeout(function () { checkStatus(c + 1) }, 10000);
										}
									}
								}
							});
						};
						checkStatus(1);*/
						},
				data: {
					"vid-title": intendedName,
					"vid-description": intendedDesc,
					"vid-package": document.getElementById("vid-package").value,
					"vid-key": uuid + ext,
					"pub-delay": newUI.find(".publish-delay").is(":checked"),
					"pub-time": timestr,
					"pub-date": newUI.find(".pubdate").val(),
					"channel-id": jQuery("#manage-videos").data("channelid"),
					"size": file_size
				},
				error:function(){
					newUI.find(".statuses .head").html("Processing failed");
					newUI.find(".statuses .advice").html("Upload server at capacity. Please try again later.");
				}
			});
		});

//		if (jQuery(this).text() == "Publish"){
			//jQuery("#upload-progress .options .cancel").click();
//			jQuery(this).text("Save");
			//jQuery("a[rel='manage-videos']").click();
			setTimeout(function() {
		                FineUpload2.displayPendingVideos();
			}, 2500);
//		}
	}
		FineUpload2.initializeUploadUI = initializeUploadUI;
		/*
	jQuery("#upload-progress .options .cancel, #upload-submit").on("click", function(){	
		jQuery("#publish-delay").attr("checked", false);
		jQuery("#upload-submit").removeClass("complete");
		jQuery("#upload-progress").removeClass("active complete");
		jQuery("#progress-bar").css("width", "0%");
		jQuery("#progress-bar").html('');
		jQuery("#vid-shortDescription").val('');
		jQuery("#vid-name, #vid-shortDescription").css("display", "");
		jQuery("#uploadform .publishcontainer").not(".hides").css("display", "");
		jQuery("#vid-name").val('');
		//jQuery("#uploadform button").css("display", "none");
					var c = document.getElementById("uploadform").children;
		c[1].style.display = "none";
		c[0].style.display = "unset";
		document.getElementById("uploadform").style.width = "";
		FineUpload2.uploader.cancelAll();
	});*/
	/*
	jQuery("#upload-progress .options .pause").on("click", function(){
		jQuery("#upload-progress .options .pause").hide();
		jQuery("#upload-progress .options .continue").show();
		FineUpload2.uploader.pauseUpload(FineUpload2.file_id);
		jQuery("#upload-progress .loading-gear").addClass("pause");
	});
	jQuery("#upload-progress .options .continue").on("click", function(){
		jQuery("#upload-progress .options .pause").show();
		jQuery("#upload-progress .options .continue").hide();
		FineUpload2.uploader.continueUpload(FineUpload2.file_id);
		jQuery("#upload-progress .loading-gear.pause").removeClass('pause');
	});*/
	jQuery("#upload-file").change(function (e) {
		var e = document.getElementById("upload-file");
		for (var i = 0; i < e.files.length; i++) {
			var typ = e.files[i].type;
			if (typ.indexOf("video/") == -1) {
				alert("The chosen file is not a video format.");
				return;
			} else {
				FineUpload2.uploader.addFiles(e.files[i]);
				//initializeUploadUI(e.files[i]);
			}
		}
		
	//		if (jQuery("#upload-widget").css("display") == "none") { jQuery("a[rel='upload-widget']")[0].click(); }
	});

	}
}

// analytics iframe firefox bug
jQuery(document).ready(function () {
	jQuery("#bc-analytics .g-ana-go").on("click", function () {
		var iframes = jQuery("#bc-analytics iframe");
		var dates = document.querySelectorAll("#bc-analytics .g-ana-date");
		for (var i = 0; i < iframes.length; i++) {
			var src = iframes[i].src;
			var query = src.split('?')[1];
			var params = query.split('&');
			for (var j = 0; j < params.length; j++) {
				if (params[j].indexOf("start_date") == 0) {
					src = src.replace(params[j], "start_date=" + dates[0].value);
				} else if (params[j].indexOf("end_date") == 0) {
					src = src.replace(params[j], "end_date=" + dates[1].value);
				}
			}
			iframes[i].src = src;
		}
	});
	if (jQuery('#bc-analytics').length) {
		var observer = new MutationObserver(function (mutations) {
			if (document.getElementById("bc-analytics").style.display != "none" ||
				document.getElementById("dc-analytics").style.display != "none") {
				jQuery('#bc-analytics iframe').attr('src', function (i, val) { return val; }); // reload?
				jQuery("#analytics-info").css("display", jQuery("#bc-analytics").css("display"));
				if (document.getElementById("dc-analytics")){
					jQuery("#analytics-info").css("display", jQuery("#dc-analytics").css("display"));
				}
			}
		});

		var target = document.getElementById('bc-analytics');
		observer.observe(target, { attributes: true, attributeFilter: ['style'] });

		if (document.getElementById("dc-analytics")){
			var target2 = document.getElementById("dc-analytics");
			observer.observe(target2, { attributes: true, attributeFilter: ['style'] });
		}
	}
});


/* dashboard functions "notification" and sidebar */
var DashSettingsMenu =
{
	init: function () {

		var handleRelClick = function (e) {
			e.preventDefault();
			jQuery("#sidebar-options a[rel='" + jQuery(this).attr("rel") + "']")[0].click(); // forward the click to catch the fancy stuff
			DashSettingsMenu.close();
		};

		jQuery("#dash-settings, #dash-settings-sublist").remove().appendTo("body");
		jQuery(".dashicon.schoollogo").click(function (e) {
			e.stopPropagation();
			DashNotifier.close();
			DashSettingsMenu.open();
		});
		jQuery(document).click(function () {
			DashSettingsMenu.close();
		});
		jQuery("#dash-settings-sublist a, #dash-settings .supportbtn, #dashboard-content .dash-btn").click(handleRelClick);

		//jQuery("#manage-videos .mvids a[rel]").click(handleRelClick);

		jQuery("li:has('.settingshover'), #dash-settings-sublist").hover(function () {
			var offset = jQuery("#dash-settings").offset();
			jQuery("#dash-settings-sublist").show().css({ "left": (offset.left - jQuery("#dash-settings-sublist").width()) + "px", "right": "unset" });
		}, function () {
			jQuery("#dash-settings-sublist").hide();
		});

		var scoreboardTileImage = jQuery(".icon.scoreboard");
		scoreboardTileImage.parent().hover(function(){
			scoreboardTileImage.attr("src", "https://striv.tv/wp-content/themes/striv/style/img/dash-scicon-orange.png");
		}, function(){
			scoreboardTileImage.attr("src", "https://striv.tv/wp-content/themes/striv/style/img/dash-scicon-black.png");
		});
	},
	open: function () {
		jQuery("#dash-settings").show();
	},
	close: function () {
		jQuery("#dash-settings, #dash-settings-sublist").hide();
	}
};

var TutorialsPage = function () {
	jQuery(document).ready(function () {
		var template = `
<!DOCTYPE html>
<html><head><script src="https://player.dacast.com/js/player.js"></script>
<script>
window.addEventListener("load", function(){ 
    window.player = dacast("VIDEO_IDENTIFIER", "video", {});
});
</script>
</head>
<body><div id="video"></div></body></html>`;
		var pairs = [];
		var $ = jQuery;

		$("div.striv-dacast-video").each(function (i, v) {
			var ifr = document.createElement("iframe");
			$(this).append(ifr);
			ifr.contentDocument.open();
			ifr.contentDocument.write(template.replace("VIDEO_IDENTIFIER",
				$(this).data("video-id")));
			ifr.allowFullscreen = true;
			ifr.contentDocument.close();

			setTimeout(function () {
				pairs.push({
					'player': function () { return this.dom.contentWindow.player; },
					'dom': ifr
				});
			}, 10);
		});
		$(".elementor-tab-title").click(function () {
			for (var i = 0; i < pairs.length; i++) {
				var visible = $(pairs[i].dom)
					.parents(".elementor-accordion-item")
					.find(".elementor-tab-title.elementor-active")
					.length > 0;
				if ($(pairs[i].dom).parents(".elementor-accordion-item").length == 0) {
					visible = true;
				}
				if (!visible) {
					pairs[i].player().pause();
				}
			}
		});
	});
};

var DashNotifier =
{
	init: function () {
		var storage = localStorage.getItem("notificationTime");
		var lastRead = (storage == null) ? Date.now() : storage;
		jQuery("#dash-notifier").remove().appendTo("body");
		jQuery(".dashboardmenu").css("top", (jQuery(".dashicon.notifications").offset().top + 15 + jQuery(".dashicon.notifications").height()) + "px");

		jQuery(".dashicon.notifications").click(function (e) {
			e.stopPropagation();
			DashSettingsMenu.close();
			DashNotifier.open();
		});

		jQuery(document).click(function () {
			DashNotifier.close();
		});

		var unread = 0;
		jQuery("#dash-notifier").find("a:not('.alert')").remove();
		var e = jQuery("#timeline .item:not('.load-more-btn')")
		for (var i = 0; i < e.length; i++) {
			var title = jQuery(e[i]).find("h4").text();
			var actions = jQuery(e[i]).find(".action-btn");
			var time = jQuery(e[i]).find(".dateDiv");
			var timestr = time.text();
			var timestamp = time.data("stamp");

			if (timestamp > lastRead) {
				unread++;
			}
			var href = "";
			var isrc = "";
			if (actions.length != 0) {
				href = actions[0].href;
			}
			var img = jQuery(e[i]).find("img.wp-post-image");
			if (img.length != 0) {
				isrc = img[0].src;
			}
			var mold = jQuery("<a><span>" + title + "<span class='notifdate'>" + timestr + "</span></span></a>");
			if (href != "") {
				mold.attr("href", href);
			} else {
				mold.click(function () {
					jQuery("a[href='#timeline']")[0].click()
				});
			}

			if (unread != 0) {
				DashNotifier.unread = unread;
				DashNotifier.pushUnread();
				console.log("pushing");
			}

			if (isrc != "") {
				mold.append("<img src='" + isrc + "'/>");
			}

			jQuery("#dash-notifier").append(mold);
		}
		DashNotifier.inited = true;
	},
	open: function () {
		// get thing
		localStorage.setItem("notificationTime", Math.floor(Date.now() / 1000));
		jQuery("#dash-notifier").show().scrollTop(0);
		DashNotifier.unread = 0;
		DashNotifier.pushUnread();
	},
	unread: 0,
	inited: false,
	pushUnread: function () {
		jQuery(".badge-number").css("display", "unset").html(DashNotifier.unread);
		if (DashNotifier.unread == 0) { jQuery(".badge-number").css("display", "none"); }
	},
	close: function () {
		jQuery("#dash-notifier").hide();
	},
	addNotice: function (message, rel) {
		DashNotifier.unread++;
		DashNotifier.pushUnread();

		var e = jQuery("<a><span>" + message + "</a></span>");
		e.click(function () {
			jQuery("#sidebar-options a[rel='" + rel + "']")[0].click(); // forward the click to catch the fancy stuff
		});

		jQuery("#dash-notifier .header").after(e);
	}

};


//Analytics Retrieving
var BCAnalytics =
{
	timer: '',
	chartData: [],

	init: function () {

		jQuery('#analytics-submit').click(function (event) {
			event.preventDefault();

			jQuery('#bc-analytics').addClass('active');
			jQuery('#analytics-display').html('');
			jQuery('#analytics-display').addClass('loading');

			//Re-layout the items that are showing, if applicable
			if (jQuery('#social-feed').length > 0) {
				RelatedInfo.msnry.layout();
			}

			var target = jQuery('#analyticsform').attr('action');
			//alert(target);

			jQuery.post(target, jQuery('#analyticsform').serialize(), function (data) {

				jQuery('#analytics-display').html(data);
				jQuery('#analytics-display').removeClass('loading');

				//Re-layout the items that are showing now that we've changed the height, if applicable
				if (jQuery('#social-feed').length > 0) {
					RelatedInfo.msnry.layout();
				}

				//BCAnalytics.plotGraph();

			});
		});
	},

	plotGraph: function () {
		BCAnalytics.chartData = [];

		var points = jQuery('#chart-data div');
		for (i = 0; i < points.length; i++) {
			var series = [points.eq(i).attr('title'), parseInt(points[i].attr('y'))]

			BCAnalytics.chartData[i] = series;
		}

		//console.log(BCAnalytics.chartData);

		var plot = jQuery.plot("#analytics-chart", BCAnalytics.chartData, {
			series: {
				bars: {
					show: true,
					barWidth: 0.6,
					align: "center"
				}
			},
			xaxis: {
				mode: "categories",
				tickLength: 0
			}
		});
	}
}


//Dashboard Navigation
var DashboardNav =
{
	init: function (event) {
		//Hide all dashboard content
		//jQuery('#dashboard-content .item').hide();

		//Listen for clicks on the top tabs
		//jQuery('#dashboard-tabs a').click(DashboardNav.sort);

		//Listen for clicks on the non-drop-down side links
		jQuery('#sidebar-options a:not(:has(.down)), #dash-settings .supportbtn').click(DashboardNav.sort);

		//Listen for clicks on the drop-down side links
		jQuery("#sidebar-options a:has(span.down)").click(function (event) {
			event.preventDefault();
			jQuery(this).next("span.collapse").toggle();
			var down = jQuery(this).find(".down");
			down.toggleClass("active");
		});

		//Listen for clicks on the Upload icon
		jQuery(".dashicon.upload").click(function () {
			jQuery('#dashboard-content .item').hide();
			jQuery("#upload-widget").show();
		});

		jQuery(".dropbox-pagination .action-btn").on("click", function(e) {
			jQuery("#stream-elements .broad-elem-page").hide();
			jQuery("#stream-elements .broad-elem-page." + jQuery(this).prop('rel')).show();
			DashboardUtils.activateDropboxEmbeds("#stream-elements .broad-elem-page." + jQuery(this).prop('rel') + " .dropbox-embeddable");
		});

		//Go straight to a certain tab, if specified
		if (window.location.hash) {
			//window.scrollTo(0, 0); // execute it straight away

			var hashval = window.location.hash.substring(1);

			//window.scrollTo(0,0);
			//console.log(hashval);	

			//Trigger a click event on the proper link
			jQuery('#dashboard-tabs a[rel=' + hashval + '], #sidebar-options a[rel=' + hashval + ']').trigger('click');
			jQuery('#innercontent').css({ overflow: 'visible' });
		}

		//Hide all but the first 10 Timeline Posts
		jQuery('#timeline .item').each(function (index, el) {
			if (index > 9) {
				jQuery(el).hide();
			}
		});

		//Listen for clicks on the "Show More" links
		jQuery('.load-more-btn').click(DashboardNav.loadMore);

		//Remove the Post Updates when the 'X' is clicked
		jQuery('a.remove-update').click(DashboardNav.removeUpdate);

		//Make form fields required in Safari and older browsers
		if (DashboardNav.hasHtml5Validation()) {
			jQuery('form.validate-form').submit(DashboardNav.validateForm);
		}

		//Expand the Edit Event forms when the Edit icon is clicked
		jQuery('#existing-events .manage-event .event-title a.edit-event').click(DashboardNav.expandEvent);

		//Listen for clicks on the Delete Event buttons
		jQuery('#existing-events .manage-event .event-title a.delete-event').click(DashboardNav.deleteEvent);

		//Handle the time drop-down elements in the event forms
		jQuery('select.time_select').change(DashboardNav.selectTime);

		//Handle the Activity & Opponent fields in the event forms
		jQuery('select.activity_select').change(DashboardNav.populateOpponent);

		jQuery.expr[':'].icontains = function (a, i, m) { //credit: stackoverflow highway-of-life
			return jQuery(a).text().toUpperCase()
				.indexOf(m[3].toUpperCase()) >= 0;
		};

	},

	sort: function (event) {
		event.preventDefault();
		// put anchor back in
		var anchorSplit = jQuery(this).prop("href").split('#');
		if (anchorSplit.length == 2) {

			var hash = anchorSplit[1];
			hash = hash.replace( /^#/, '' );
			var node = jQuery( '#' + hash );
			if ( node.length ) {
				  node.attr( 'id', '' );
			}
			document.location.hash = hash;
			if ( node.length ) {
				  node.attr( 'id', hash );
			}

//			window.location.hash = anchorSplit[1];
//			window.scrollTo(0,0);
		}

		if (jQuery('#dashboard-alerts').length > 0) {
			jQuery('#dashboard-alerts').hide();
		}

		var sortval = jQuery(this).attr('rel');
		//console.log(sortval);

		jQuery('#dashboard-content .item').hide();
		jQuery('#' + sortval).show();

		if (sortval == 'timeline') {
			jQuery('#timeline .item').each(function (index, el) {
				if (index < 10) {
					jQuery(el).show();
				}
			});
		}

		if (sortval == 'tutorials-page') {
			jQuery('#tutorials-page .item').show();
		}

		if (sortval == 'curriculum') {
			jQuery('#timeline .courses').show();
		}

		if (sortval == "page-home"){
			jQuery("#dashboard-alerts").show();
		}


		jQuery(".item.itemfilter").remove();

		// on pages with buttons, allow for filtering. 
		if (['timeline', 'curriculum', 'tutorials-page'].indexOf(sortval) != -1) {
			var clickDiv = jQuery("<div>Filters &#9660;</div>");
			var filters = jQuery("<div class='item itemfilter'><div class='category-buttons' style='display:none;'></div></div>");
			var searchSpan = jQuery("<span style='float:right;'><input id='contentsearch' placeholder='Search...' type='text' /></span>");
			clickDiv.append(searchSpan);
			filters.prepend(clickDiv);

			searchSpan.find("#contentsearch").on("keyup", (e) => {
				var squery = jQuery(e.target).val();
				if (squery.length != 0) {
					jQuery("#" + sortval + " .item:not(:first)").hide();
				}
				jQuery("#" + sortval + " .item" + ":icontains('" + squery.split(' ').join("'):icontains('") + "')").show();
			}).on("click", (e) => { e.stopPropagation(); });;


			clickDiv.on("click", function () {
				var buttons = jQuery(this).parent().find(".category-buttons");
				buttons.toggle();
				buttons.empty();
				[...(new Set(
					jQuery.makeArray(jQuery("#" + sortval + " .item").not(":first").find(".category-buttons a")
						.map(function (a, b) { return b.innerHTML; }))))]
					.sort().forEach((value) => { buttons.append("<a rel='category tag' href=''>" + value + "</a> "); });

				buttons.find("a").on("click", (a) => {
					a.preventDefault();
					jQuery(a.target).toggleClass("filter-active");
					DashboardNav.filterItems(jQuery(this).parents(".item"));
				});
			});

			// if there's a breadcrumb, go after it
			if (jQuery("#" + sortval).find(".breadcrumbs").length > 0){
				jQuery("#" + sortval).find(".breadcrumbs").after(filters);
			} else {
				jQuery("#" + sortval).prepend(filters);
			}
		}

		jQuery('#sidebar-options a').removeClass('active');

		jQuery(this).addClass('active');

		//Change the breadcrumb nav when links are clicked
		var op = jQuery("#dash-breadcrumbs");
		op.html("");

		//Add the 'Dashboard' link first if a different link was clicked
		if (jQuery(this).attr('rel') != 'page-home') {
			jQuery("#sidebar-options a").first().clone(true).appendTo(op);
		}

		//Add the drop-down link if clicked link is inside a drop-down
		if (jQuery(this).parents(".collapse").length > 0) {
			op.append(" &gt; ");
			jQuery(this).parents(".collapse").prev("a").clone(true).appendTo(op);
		}

		op.append(" &gt; ");
		jQuery(this).clone(true).appendTo(op);

		//Remove any images that may have come over in the cloning processes
		op.find("img").remove();
		op.css("display", "none");

	},

	filterItems: function (clicked) {
		var tags = [...jQuery(".item.itemfilter").find(".category-buttons a.filter-active").map((a, b) => { return b.innerHTML; })];

		// in use: AND filtering
		var gooditems = jQuery(clicked).parent().find(".item:not(:first)")
			.filter((ind, elem) => {
				return (jQuery(elem).find(".category-buttons a")
					.filter((i, aElem) => { return tags.indexOf(aElem.innerHTML) != -1; })).length == tags.length;
			});

		// optional: OR filtering. 
		//var gooditems = jQuery(clicked).parent().find(".item:not(:first) a").filter((ind, elem) => { return tags.indexOf(elem.innerHTML) != -1; }).parents(".item");
		var baditems = jQuery(clicked).parent().find(".item:not(:first)").not(gooditems);
		if (tags.length == 0) {
			gooditems.show();
			baditems.show();
		} else {
			gooditems.show();
			baditems.hide();
		}
	},

	loadMore: function (event) {
		event.preventDefault();

		jQuery('#timeline .item').show();

		jQuery(this).hide();
	},

	removeUpdate: function (event) {
		event.preventDefault();

		jQuery(this).parent().remove();
	},

	hasHtml5Validation: function () {
		return typeof document.createElement('input').checkValidity === 'function';
	},

	validateForm: function (event) {
		//console.log('form validation fired');

		if (!this.checkValidity()) {
			// Prevent default stops form from firing
			event.preventDefault();

			jQuery(this).addClass('invalid');
			jQuery(this).children('p.status').html('<strong>All fields are required. Please review the form above and fill in any empty fields.</strong>');

		} else {
			jQuery(this).removeClass('invalid');
			jQuery(this).children('p.status').html('');
		}
	},

	expandEvent: function (event) {
		event.preventDefault();

		jQuery(this).parent().parent().toggleClass('active');
	},

	deleteEvent: function (event) {
		event.preventDefault();

		jQuery(this).parent().submit();
	},

	selectTime: function (event) {
		var hidden_field = jQuery(this).attr('rel');
		var time_part = jQuery(this).attr('name');
		var current_time = jQuery('#' + hidden_field).val().split(':');
		if (time_part == 'hour') {
			current_time[0] = jQuery(this).val();
		} else {
			current_time[1] = jQuery(this).val();
		}
		jQuery('#' + hidden_field).val(current_time[0] + ':' + current_time[1]);
	},

	populateOpponent: function (event) {
		var opponent_field = jQuery(this).attr('rel');
		var activity = jQuery(this).val();
		if (['baseball', 'basketball', 'football', 'soccer', 'softball', 'track', 'volleyball', 'wrestling'].indexOf(activity) == -1) {
			jQuery('#' + opponent_field).val(activity.charAt(0).toUpperCase() + activity.slice(1));
			jQuery('#channelsearch').val(activity.charAt(0).toUpperCase() + activity.slice(1));
			//$(opponent_field).hide();
		} else {
			jQuery('#' + opponent_field).val('');
			//$(opponent_field).show();
		}
	},

	shallowClone: function (e) {
		var e2 = jQuery("<" + e.tagName + ">" + e.innerHTML + "</" + e.tagName + ">");
		e2.click(function () {
			e.click();
		});
		return e2;
	}

}


//Start some functions aon all pages
jQuery(document).ready(function () {
	VideoSwitch.init();
	ChannelSearch.init();
	MobileNav.init();
});


function OpponentSelection(names, opponentList, defaultSchool, eventSelection){

  // names: {opponent_long opponent_short, text}
  var that = this;

  function getRequireOpponent(){
    if (!eventSelection){
      return false;
    }
    var OPPONENT_SPORTS = ['volleyball', 'basketball', 'football', 'soccer', 'hockey', 'softball'];
    return (OPPONENT_SPORTS).indexOf(eventSelection.value) != -1;
  }

  function setTextboxRequiredStatus(){
    // to require the input, the EVENT needs to require and the STATE needs to require. 
	  // state REQUIRE meaning that it's not yet submitted
    var stateRequiresInput = that.CURRENT_STATE == that._STATE_SHOW_TEXTBOX;
    var eventRequiresInput = getRequireOpponent();
    that.textInput.required = stateRequiresInput && eventRequiresInput;
  }

  if (eventSelection){
    eventSelection.addEventListener("change", setTextboxRequiredStatus);
  }
  
  this._STATE_SHOW_RESULT = 0;
  this._STATE_SHOW_TEXTBOX = 1;
  this.CURRENT_STATE = this._STATE_SHOW_TEXTBOX;


  this.opponentName = document.createElement("input");
  this.opponentName.type = "hidden";
  this.opponentName.name = names.opponent_long;

  this.opponentAbbr = document.createElement("input");
  this.opponentAbbr.type = "hidden";
  this.opponentAbbr.name = names.opponent_short;

  this.textInput = document.createElement("input");
  this.textInput.type = "text";
  this.textInput.className = "channel-input";
  this.textInput.name = names.text;
  this.textInput.placeholder = "Start typing to search";
  //this.textInput.required = true;
  setTextboxRequiredStatus();

  this.channelDisplay = document.createElement("div");
  this.channelDisplay.className = "channel-display";
  this.channelDisplay.innerHTML = "<span class='name'>Channel</span> <span class='cancel' title='Click to make a new selection'>&#9746;</span>";
  this.channelDisplay.style.display = 'none';

  this.channelList = opponentList.cloneNode(true);
  this.channelList.className="channel-listing";
  this.channelList.id = "";
  // this.channelList.innerHTML = "<a class='searchable'>Link</a><a class='searchable'>Link</a><a class='searchable'>Link</a>";
  var notfound = document.createElement('p');
  notfound.className = 'notfound';
			notfound.innerHTML = "<span class='preface'>No matches found.</span> Use \"<a class='notfound-target' href='javascript:void();'></a>\"?";
  this.channelList.appendChild(notfound);

  var notFoundMsg = that.channelList.getElementsByClassName("notfound")[0];

  var foundTarget= notFoundMsg.getElementsByClassName("notfound-target")[0];

    
  var channelOutputName = this.channelDisplay.getElementsByClassName("name")[0];
  function showResult(){
    
    //that.channelDisplay.style.width = that.textInput.clientWidth + "px";
    if (that.textInput.clientHeight != 0){
      that.channelDisplay.style.height = that.textInput.clientHeight + "px";
    }
    that.textInput.style.display = 'none';
    that.channelDisplay.style.display = '';

    channelOutputName.innerText = that.opponentName.value;
    that.CURRENT_STATE = that._STATE_SHOW_RESULT;
    setTextboxRequiredStatus();
  }

  function showTextbox(){
    that.channelDisplay.style.display = 'none';
    that.textInput.style.display = '';
    that.CURRENT_STATE = that._STATE_SHOW_TEXTBOX;
    setTextboxRequiredStatus();
  }

  this.channelDisplay.getElementsByClassName("cancel")[0].addEventListener("click", function(e){
    showTextbox();
    that.opponentAbbr.value = "";
    that.opponentName.value = "";
  });

  setTimeout(function(){
  if (defaultSchool){
    that.opponentAbbr.value = defaultSchool.abbr;
    that.opponentName.value = defaultSchool.name;
    showResult();
  }
  }, 1);

  var textblur= function(e){
    that.textInput.value = '';
    that.channelList.style.display = 'none';
  };
  this.textInput.addEventListener("blur", textblur);

  var searchable = this.channelList.getElementsByClassName("searchable");
  [].map.call(searchable, function(e) {
	  e.href = "#";
    e.addEventListener("mousedown", function(evt){
      evt.preventDefault();
      textblur();
      that.opponentName.value = evt.target.innerText;
      that.opponentAbbr.value = evt.target.dataset.abbr;
      showResult();
    });
    e.addEventListener("mouseup", function(evt){
    });
  });

  foundTarget.addEventListener("mousedown", function (evt){
    evt.preventDefault();
    textblur();
    that.opponentName.value = evt.target.innerText;
    that.opponentAbbr.value = "";
    showResult();
  });
  
  this.textInput.addEventListener("keyup", function(e){
    if (e.target.value == ''){
      that.channelList.style.display = "none";
    } else {
      that.channelList.style.display = "block";
      that.channelList.style.width = e.target.clientWidth + "px";
      that.channelList.style.height = "200px";
      that.channelList.style.left = e.target.offsetLeft;
      that.channelList.style.top = e.target.offsetTop + e.target.clientHeight;
      var options = that.channelList.children;
      	    var matches = 0;
	    for(var i = 0; i < options.length; i++){
		if (options[i] == notFoundMsg){ continue; }
		if (matches < 20 && options[i].innerText.toLowerCase().indexOf(e.target.value.toLowerCase()) != -1){
		  options[i].style.display = "block";
	          matches++;
		} else {
                  options[i].style.display = "none";
		}
	    }

	 	 var foundPreface = notFoundMsg.getElementsByClassName("preface")[0];
	 if (matches == 0 || i == options.length || true){
		 foundTarget.innerText = e.target.value;
	   notFoundMsg.style.display = "block";
		 if (matches == 0){
		   foundPreface.innerText = "No matches found.";
		 } else {
                   foundPreface.innerText = "Not what you're looking for?";
		 }
	 } else {
           notFoundMsg.style.display = "none";
	 }
    }
  });

  
  return [this.opponentName, this.opponentAbbr, this.textInput, this.channelList, this.channelDisplay];
}

