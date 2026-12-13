/* ===================================================================
 * Black Ice - Main JS
 * Based on Imminent 1.0.0 template; unused template features removed.
 *
 * ------------------------------------------------------------------- */

(function($) {

    "use strict";

    const cfg = {
                scrollDuration : 800 // smoothscroll duration
                };
    const $WIN = $(window);

    // Add the User Agent to the <html>
    // will be used for IE10/IE11 detection (Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 6.2; Trident/6.0; rv:11.0))
    const doc = document.documentElement;
    doc.setAttribute('data-useragent', navigator.userAgent);


   /* preloader
    * -------------------------------------------------- */
    const ssPreloader = function() {

        $("html").addClass('ss-preload');

        $WIN.on('load', function() {

            // will first fade out the loading animation
            $("#loader").fadeOut("slow", function() {
                // will fade out the whole DIV that covers the website.
                $("#preloader").delay(300).fadeOut("slow");
            });

            // for hero content animations
            $("html").removeClass('ss-preload');
            $("html").addClass('ss-loaded');

        });
    };


   /* smooth scrolling
    * ------------------------------------------------------ */
    const ssSmoothScroll = function() {

        $('.smoothscroll').on('click', function (e) {
            const target = this.hash;
            const $target = $(target);

            e.preventDefault();
            e.stopPropagation();

            $('html, body').stop().animate({
                'scrollTop': $target.offset().top
            }, cfg.scrollDuration, 'swing').promise().done(function () {
                window.location.hash = target;
            });
        });

    };


   /* back to top
    * ------------------------------------------------------ */
    const ssBackToTop = function() {

        const pxShow      = 500;
        const $goTopButton = $(".ss-go-top");

        // Show or hide the button
        if ($(window).scrollTop() >= pxShow) $goTopButton.addClass('link-is-visible');

        $(window).on('scroll', function() {
            if ($(window).scrollTop() >= pxShow) {
                if(!$goTopButton.hasClass('link-is-visible')) $goTopButton.addClass('link-is-visible');
            } else {
                $goTopButton.removeClass('link-is-visible');
            }
        });
    };


   /* map link: open Google Maps on desktop, keep geo: URI on mobile
    * ------------------------------------------------------ */
    const ssGoogleMap = function() {
        const hackerspaceLocationElement = document.getElementById("hackerspace_location");
        if (!hackerspaceLocationElement) return;

        const match = hackerspaceLocationElement.href.match(/geo:([0-9.,]+)(;u=\d+)?/);
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (match && !isMobile) {
            hackerspaceLocationElement.href = `https://www.google.com/maps?q=${match[1]}`;
            hackerspaceLocationElement.target = "_blank";
        }
    };


   /* initialize
    * ------------------------------------------------------ */
    (function ssInit() {

        ssPreloader();
        ssSmoothScroll();
        ssBackToTop();
        ssGoogleMap();

    })();

})(jQuery);
