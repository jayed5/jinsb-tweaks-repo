// Pop-Out Bezel dla jinsb
(() => {
    log("PopOutBezel: loaded");

    const COLOR = [0.0, 0.8, 1.0, 1.0]; // RGBA – niebieski

    hook("SpringBoard", "_handlePhysicalButtonEvent:", function (self, orig, event) {
        log("Button event: " + event); // tymczasowo – sprawdź kody w logu

        const result = orig.call(self, event);

        if (!pref("enabled")) return result; // tweak wyłączony → tylko przekaż dalej

        if (event === 102 || event === 103) {
            animateBezel();
        }
        return result;
    });

    function animateBezel() {
        try {
            const app = cls("UIApplication").sharedApplication();
            const win = app.keyWindow();
            if (!win) { log("PopOut: no keyWindow"); return; }

            const layer = win.layer();
            const thickness = pref("thickness") || 8.0;
            const duration  = pref("duration")  || 0.4;

            const uiColor = cls("UIColor").colorWithRed_green_blue_alpha_(
                COLOR[0], COLOR[1], COLOR[2], COLOR[3]
            );
            layer.setBorderColor_(uiColor.CGColor());

            let step = 0;
            const steps = 6;
            const stepDur = duration / (steps * 2);

            function up() {
                step++;
                layer.setBorderWidth_(thickness * (step / steps));
                if (step < steps) {
                    after(stepDur, up);
                } else {
                    step = 0;
                    after(stepDur, down);
                }
            }

            function down() {
                step++;
                layer.setBorderWidth_(thickness * (1 - step / steps));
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

    // przy wyłączeniu tweaka w aplikacji – zdejmij ramkę
    onSwitch(on => {
        if (!on) {
            try {
                const win = cls("UIApplication").sharedApplication().keyWindow();
                if (win) win.layer().setBorderWidth_(0);
            } catch (e) {}
        }
    });
})();
