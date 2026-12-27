/**
 * 
 */
ville.Class.define("ville.ui.overlay.FloatingIndicator", {
    
    extend: ville.ui.core.Box,

    construct(component) {

        this.base(arguments, component);

    },

    properties: {

        // overridden
        appearance: {
            refine: true,
            init: "floatingindicator"
        }

    }

  });
