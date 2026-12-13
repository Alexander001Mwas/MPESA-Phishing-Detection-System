
/*
    M-Pesa SMS Phishing Detection System
    Knowledge-Based Inference Engine
*/

class InferenceEngine {

    constructor() {
        this.rules = [];
    }

    // Load expert rules from kb.json
    async loadKnowledgeBase() {

        try {
            const response = await fetch("data/kb.json");

            if (!response.ok) {
                throw new Error("Could not load knowledge base.");
            }

            const knowledgeBase = await response.json();

            this.rules = knowledgeBase.rules;

            console.log(
                "Knowledge Base Loaded:",
                this.rules.length,
                "rules"
            );

            return true;

        } catch (error) {

            console.error("Knowledge Base Error:", error);

            throw error;
        }
    }

    // Check whether one condition is satisfied
    
checkCondition(condition, message, entities) {
        if (condition.type === "phrase") {

            return condition.values.some(value =>
                message.toLowerCase().includes(value.toLowerCase())
            );
        }

        if (condition.type === "entity") {

            return condition.values.some(entityName =>
                Array.isArray(entities[entityName]) &&
                entities[entityName].length > 0
            );
        }

        return false;
    }

    // Forward chaining: derive conclusions from satisfied conditions
// Forward chaining: apply rules to known facts

f// Iterative Forward Chaining
forwardChain(message, nlpResults) {

    const facts = [];

    // Collect initial facts from NLP entity detection
    for (const [entityType, values] of Object.entries(nlpResults.entities)) {
        if (values.length > 0) {
            facts.push(entityType);
        }
    }

    const firedRules = [];
    const reasoningTrace = [];
    const firedRuleIds = new Set();

    let newFactFound = true;

    // Continue reasoning while new facts are discovered
    while (newFactFound) {

        newFactFound = false;

        for (const rule of this.rules) {

            // Prevent the same rule from firing repeatedly
            if (firedRuleIds.has(rule.id)) {
                continue;
            }

            const conditionsSatisfied = rule.all.every(condition => {

                // Check original SMS and detected entities
                if (this.checkCondition(
                    condition,
                    message,
                    nlpResults.entities
                )) {
                    return true;
                }

                // Check previously derived facts
                if (
                    condition.type === "fact" &&
                    condition.values.some(value => facts.includes(value))
                ) {
                    return true;
                }

                return false;
            });

            if (conditionsSatisfied) {

                firedRuleIds.add(rule.id);

                firedRules.push({
                    id: rule.id,
                    description: rule.description,
                    conclusion: rule.conclusion,
                    certainty: rule.certainty,
                    conditionsCount: rule.all.length
                });

                // Add newly derived conclusion as a fact
                if (!facts.includes(rule.conclusion)) {

                    facts.push(rule.conclusion);
                    newFactFound = true;
                }

                reasoningTrace.push({
                    ruleId: rule.id,
                    conclusion: rule.conclusion,
                    certainty: rule.certainty
                });
            }
        }
    }

    return {
        facts: facts,
        firedRules: firedRules,
        reasoningTrace: reasoningTrace
    };
}

// Backward Chaining
backwardChain(goal, message, entities) {

    // Check whether the goal is directly supported by the SMS
    for (const rule of this.rules) {

        if (rule.conclusion !== goal) {
            continue;
        }

        const conditionsSatisfied = rule.all.every(condition => {

            if (condition.type === "fact") {
                return this.backwardChain(
                    condition.values[0],
                    message,
                    entities
                );
            }

            return this.checkCondition(
                condition,
                message,
                entities
            );
        });

        if (conditionsSatisfied) {
            return true;
        }
    }

    return false;
}
    // Resolve conflicts by prioritizing more specific,
    // higher-certainty rules
    resolveConflicts(firedRules) {

        return [...firedRules].sort((a, b) => {

            if (b.conditionsCount !== a.conditionsCount) {
                return b.conditionsCount - a.conditionsCount;
            }

            return b.certainty - a.certainty;
        });
    }

    // Combine certainty scores of fired rules
    calculateCertainty(firedRules) {

        if (firedRules.length === 0) {
            return 0;
        }

        let remainingSafety = 1;

        for (const rule of firedRules) {
            remainingSafety *= (1 - rule.certainty);
        }

        return 1 - remainingSafety;
    }

    // Produce the final classification
    classifyMessage(message, nlpResults) {

        const forwardResults = this.forwardChain(
    message,
    nlpResults
);

const backwardResult = this.backwardChain(
    "High risk mobile money phishing detected",
    message,
    nlpResults.entities
);

const firedRules = forwardResults.firedRules;

        const prioritizedRules =
            this.resolveConflicts(firedRules);

        const certainty =
            this.calculateCertainty(firedRules);

        let status;

        if (certainty >= 0.7) {
            status = "HIGH RISK - POSSIBLE PHISHING";
        } else if (certainty >= 0.4) {
            status = "MEDIUM RISK - SUSPICIOUS MESSAGE";
        } else {
            status = "LOW RISK - NO STRONG PHISHING INDICATORS";
        }

        return {

            reasoningTrace: forwardResults.reasoningTrace,
            backwardResult: backwardResult,
            status: status,
    

            certainty: certainty,

            percentage: Math.round(certainty * 100),

            firedRules: prioritizedRules,

            primaryConclusion: prioritizedRules.length > 0
                ? prioritizedRules[0].conclusion
                : "No matching phishing rule",

            entities: nlpResults.entities
        };
    }
}

window.InferenceEngine = InferenceEngine;
