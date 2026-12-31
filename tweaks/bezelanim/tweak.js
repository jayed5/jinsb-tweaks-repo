

(() => {
    log("PopOut Bezel: loaded");

    
    const THICKNESS = 8.0;       
    const DURATION  = 0.4;      
    const COLOR     = [0.0, 0.8, 1.0, 1.0]; // RGBA (niebieski)

    
    hook("SpringBoard", "_handlePhysicalButtonEvent:", function(self, orig, event) {
        
        const result = orig.call(self, event);

        if (!pref("enabled")) return result;
        if (event === 102 || event === 103) {
            animateBezel();
        }
        return result;
    });

    
    function animateBezel() {
        try {
            const app = cls("UIApplication").sharedApplication();
            const win = app.keyWindow();
            if (!win) {
                log("PopOut: no keyWindow");
                return;
            }

            
            const layer = win.layer();

            // Ustaw kolor i początkową grubość
            const uiColor = cls("UIColor").colorWithRed_green_blue_alpha_(
                COLOR[0], COLOR[1], COLOR[2], COLOR[3]
            );
            layer.setBorderColor_(uiColor.CGColor());

            
            let step = 0;
            const steps = 6;
            const stepDur = DURATION / (steps * 2); // half for up, half for down

            function up() {
                step++;
                layer.setBorderWidth_(THICKNESS * (step / steps));
                if (step < steps) {
                    after(stepDur, up);
                } else {
                    step = 0;
                    after(stepDur, down);
                }
            }

            function down() {
                step++;
                layer.setBorderWidth_(THICKNESS * (1 - step / steps));
                if (step < steps) {
                    after(stepDur, down);
                } else {
                    layer.setBorderWidth_(0);
                }
            }

            up();
        } catch (e) {
            log("PopOut error: " + e);
        }
    }
})();
