/**
 * Overlay
 */
ville.Class.define("ville.ui.overlay.Overlay", {
    
    extend: ville.ui.core.Box,

    construct(component) {

        this.base(arguments, component);

    },

    properties: {

        // overridden
        appearance: {
            refine: true,
            init: "overlay"
        }

    }

  });
