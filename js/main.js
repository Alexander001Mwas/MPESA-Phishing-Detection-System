
/*
    M-Pesa SMS Phishing Detection System
    Main Application Controller
*/

const nlpEngine = new NLPEngine();
const inferenceEngine = new InferenceEngine();

// Load knowledge base
const knowledgeBaseReady =
    inferenceEngine.loadKnowledgeBase();

// Get HTML elements
const smsInput = document.getElementById("smsInput");
const analyzeButton = document.getElementById("analyzeButton");
const statusDisplay = document.getElementById("status");
const scoreDisplay = document.getElementById("score");
const firedRulesElement = document.getElementById("firedRules");
const phoneNumbersElement = document.getElementById("phoneNumbers");
const transactionCodesElement = document.getElementById("transactionCodes");
const paybillNumbersElement = document.getElementById("paybillNumbers");
const tillNumbersElement = document.getElementById("tillNumbers");

analyzeButton.addEventListener("click", async function () {

    const message = smsInput.value.trim();

    // Display the entered SMS on the 3D smartphone
const phoneMessage3D =
    document.getElementById("phoneMessage");

phoneMessage3D.setAttribute(
    "value",
    message || "Waiting for SMS analysis..."
);
    if (message === "") {
        statusDisplay.textContent =
            "Please enter an SMS message.";

        scoreDisplay.textContent =
            "Fraud Certainty Score: --";

        return;
    }

    try {

        // Wait until the knowledge base is ready
        await knowledgeBaseReady;

        // Process the message using NLP
        const nlpResults =
            nlpEngine.processMessage(message);

            // Display NLP tokens in the 3D tokenization panel
const tokens3D =
    document.getElementById("3dTokens");

tokens3D.setAttribute(
    "value",
    nlpResults.tokens.join(" | ")
);

// Display detected Kenyan financial terms in 3D
const kenyanTerms3D =
    document.getElementById("3dKenyanTerms");

kenyanTerms3D.setAttribute(
    "value",
    nlpResults.kenyanTerms.join(" | ") || "No Kenyan terms detected."
);
// Display detected entities in the 3D NER panel
const entities3D =
    document.getElementById("3dEntities");

const entityText = [
    "Phones: " + (nlpResults.entities.phoneNumbers.join(", ") || "None"),
    "Transaction Codes: " + (nlpResults.entities.transactionCodes.join(", ") || "None"),
    "Paybill: " + (nlpResults.entities.paybillNumbers.join(", ") || "None"),
    "Till: " + (nlpResults.entities.tillNumbers.join(", ") || "None")
].join("\n");

entities3D.setAttribute("value", entityText);

        // Apply expert system rules
        const analysis =
        

            inferenceEngine.classifyMessage(
                message,
                nlpResults
            );
            console.log(
    "Forward Chaining Reasoning Trace:",
    analysis.reasoningTrace
);

// Display reasoning trace in the 3D dashboard
const reasoningTrace3D =
    document.getElementById("3dReasoningTrace");

const traceText = analysis.reasoningTrace
    .map(item =>
        item.ruleId + ": " + item.conclusion
    )
    .join("\n");

reasoningTrace3D.setAttribute(
    "value",
    traceText || "No reasoning steps recorded."
);

            // Display certainty score in the 3D reasoning panel
const certainty3D =
    document.getElementById("3dCertainty");

certainty3D.setAttribute(
    "value",
    "Certainty: " + analysis.percentage + "%"
);

// Display reasoning behind the fired rules in 3D
const explanation3D =
    document.getElementById("3dExplanation");

if (analysis.firedRules.length > 0) {

    const explanation = analysis.firedRules
        .map(rule => rule.description)
        .join("\n");

    explanation3D.setAttribute("value", explanation);

} else {

    explanation3D.setAttribute(
        "value",
        "No suspicious evidence detected."
    );

}
            // Display the rules that were triggered
firedRulesElement.textContent = "";

if (analysis.firedRules.length > 0) {

    analysis.firedRules.forEach(rule => {

        const listItem = document.createElement("li");

        listItem.textContent =
            `${rule.id}: ${rule.description} — ${rule.conclusion}`;

        firedRulesElement.appendChild(listItem);

    });

} else {

    const listItem = document.createElement("li");

    listItem.textContent =
        "No suspicious rules were triggered.";

    firedRulesElement.appendChild(listItem);

}

// Display fired rules in the 3D reasoning panel
const firedRules3D = document.getElementById("3dFiredRules");

if (analysis.firedRules.length > 0) {
    const ruleText = analysis.firedRules
        .map(rule => rule.id + ": " + rule.conclusion)
        .join("\n");

    firedRules3D.setAttribute("value", ruleText);
} else {
    firedRules3D.setAttribute(
        "value",
        "No suspicious rules were triggered."
    );
}



// Display extracted phone numbers
phoneNumbersElement.textContent =
    "Phone Numbers: " +
    (nlpResults.entities.phoneNumbers.join(", ") || "None");

// Display transaction codes
transactionCodesElement.textContent =
    "Transaction Codes: " +
    (nlpResults.entities.transactionCodes.join(", ") || "None");

// Display Paybill numbers
paybillNumbersElement.textContent =
    "Paybill Numbers: " +
    (nlpResults.entities.paybillNumbers.join(", ") || "None");

// Display Till numbers
tillNumbersElement.textContent =
    "Till Numbers: " +
    (nlpResults.entities.tillNumbers.join(", ") || "None");
        // Display results
        statusDisplay.textContent = analysis.status;

        scoreDisplay.textContent =
            "Fraud Certainty Score: " +
            analysis.percentage + "%";

        // Display results in browser console
        console.log("NLP Results:", nlpResults);

        console.log("Expert System Results:", analysis);
        console.log("Backward Chaining Result:", analysis.backwardResult);

        console.log("Fired Rules:", analysis.firedRules);

        console.log(
            "Primary Conclusion:",
            analysis.primaryConclusion
        );

        // Update result panel colour
        const resultPanel =
            document.getElementById("result");

        if (analysis.percentage >= 70) {
            resultPanel.style.borderLeftColor = "red";
        } else if (analysis.percentage >= 40) {
            resultPanel.style.borderLeftColor = "orange";
        } else {
            resultPanel.style.borderLeftColor = "green";
        }

        // Update the 3D threat indicator
const threatIndicator =
    document.getElementById("threatIndicator");

if (analysis.percentage >= 70) {
    threatIndicator.setAttribute("color", "red");
} else if (analysis.percentage >= 40) {
    threatIndicator.setAttribute("color", "orange");
} else {
    threatIndicator.setAttribute("color", "green");
}  
// Send analysis results to the custom A-Frame component
threatIndicator.setAttribute("threat-monitor", {
    score: analysis.percentage,
    status: analysis.status
});

// Update the 3D fraud score
const threatScore3D =
    document.getElementById("3dThreatScore");

threatScore3D.setAttribute(
    "value",
    "FRAUD SCORE: " + analysis.percentage + "%"
);

// Update 3D score colour
if (analysis.percentage >= 70) {
    threatScore3D.setAttribute("color", "red");
} else if (analysis.percentage >= 40) {
    threatScore3D.setAttribute("color", "orange");
} else {
    threatScore3D.setAttribute("color", "green");
}

// Update the 3D threat status
const threatStatus3D =
    document.getElementById("3dThreatStatus");

threatStatus3D.setAttribute(
    "value",
    "THREAT LEVEL: " + analysis.status
);

// Update threat status colour
if (analysis.percentage >= 70) {
    threatStatus3D.setAttribute("color", "red");
} else if (analysis.percentage >= 40) {
    threatStatus3D.setAttribute("color", "orange");
} else {
    threatStatus3D.setAttribute("color", "green");
}

// Update the 3D threat gauge
const threatGauge =
    document.getElementById("threatGauge");

const gaugeWidth =
    Math.max(0.05, (analysis.percentage / 100) * 2.3);

threatGauge.setAttribute(
    "width",
    gaugeWidth
);

// Move the gauge fill as its width changes
threatGauge.setAttribute(
    "position",
    `${-0.05 + gaugeWidth / 2} 1.5 -2.93`
);

// Change gauge colour according to risk
if (analysis.percentage >= 70) {
    threatGauge.setAttribute("color", "red");
} else if (analysis.percentage >= 40) {
    threatGauge.setAttribute("color", "orange");
} else {
    threatGauge.setAttribute("color", "green");
}
    } catch (error) {

        statusDisplay.textContent =
            "Unable to load the knowledge base.";

        console.error(error);
    }

});
