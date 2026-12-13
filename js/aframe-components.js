
/*
    M-Pesa SMS Phishing Detection System
    Custom A-Frame Components
*/

AFRAME.registerComponent("threat-monitor", {

    schema: {
        score: { type: "number", default: 0 },
        status: { type: "string", default: "WAITING" }
    },

    update: function () {

        const score = this.data.score;
        const status = this.data.status;

        let colour = "green";

        if (score >= 70) {
            colour = "red";
        } else if (score >= 40) {
            colour = "orange";
        }

        this.el.setAttribute("color", colour);

        console.log(
            "3D Threat Monitor Updated:",
            score + "%",
            status
        );
    }

});
