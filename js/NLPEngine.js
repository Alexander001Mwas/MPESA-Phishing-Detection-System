
/*
    M-Pesa SMS Phishing Detection System
    Natural Language Processing Engine
*/

// Common English and Kiswahili stop words

// Common English, Kiswahili and Sheng stop words
const STOP_WORDS = [
    // English
    "the", "is", "a", "an", "to", "and", "of", "in",
    "your", "you", "for", "on", "with", "are", "was",
    "were", "be", "been", "being", "this", "that",
    "it", "at", "from", "by", "as", "or", "but",

    // Kiswahili
    "ni", "na", "ya", "kwa", "wa", "za", "ku",
    "katika", "hii", "hiyo", "yako", "yangu",
    "sana", "pia", "lakini", "au", "si",

    // Common Sheng
    "maze", "manze", "aki", "sasa", "niaje"
];

// Kenyan English, Kiswahili and Sheng financial vocabulary
const KENYAN_FINANCIAL_TERMS = [
    "mpesa", "m-pesa", "safaricom",
    "fuliza", "till", "paybill",
    "pesa", "hela", "akaunti",
    "akaunt", "tuma", "kutuma",
    "lipa", "malipo", "deni",
    "thibitisha", "nambari", "simu",
    "pata", "rudisha", "rejesha",
    "haraka", "imefungwa", "fungwa",
    "mteja", "ujumbe", "tapeli",
    "utapeli", "scam", "fraud"
];

// Reference corpus for TF-IDF and cosine similarity
const SMS_CORPUS = [
    {
        category: "phishing",
        message: "Your M-Pesa account will be blocked. Verify immediately by calling this number."
    },
    {
        category: "phishing",
        message: "Reverse your M-Pesa transaction immediately to avoid losing your money."
    },
    {
        category: "phishing",
        message: "Your account is suspended. Send your PIN to verify your account."
    },
    {
        category: "phishing",
        message: "Congratulations you have won money. Call immediately to claim your prize."
    },
    {
        category: "phishing",
        message: "Your Fuliza account has been blocked. Contact this number urgently."
    },
    {
        category: "legitimate",
        message: "You have received money through M-Pesa. Thank you for using Safaricom."
    },
    {
        category: "legitimate",
        message: "Your M-Pesa transaction was successful. Thank you."
    },
    {
        category: "legitimate",
        message: "You have paid your bill successfully through M-Pesa."
    },
    {
        category: "legitimate",
        message: "Your account balance has been updated successfully."
    },
    {
        category: "legitimate",
        message: "You have received your monthly M-Pesa statement."
    }
];

class NLPEngine {

    // 1. Convert message to lowercase tokens
    tokenize(message) {
        return message
            .toLowerCase()
            .match(/[a-z0-9]+/g) || [];
    }

    // Detect Kenyan financial and mobile-money terms
detectKenyanTerms(tokens) {
    return tokens.filter(token =>
        KENYAN_FINANCIAL_TERMS.includes(token)
    );
}
    // 2. Remove common stop words
    removeStopWords(tokens) {
        return tokens.filter(token => !STOP_WORDS.includes(token));
    }

    // 3. Basic morphological normalization
    normalizeWords(tokens) {
        return tokens.map(token => {
            if (token.length > 4 && token.endsWith("ing")) {
                return token.slice(0, -3);
            }

            if (token.length > 3 && token.endsWith("ed")) {
                return token.slice(0, -2);
            }

            if (token.length > 3 && token.endsWith("s")) {
                return token.slice(0, -1);
            }

            return token;
        });
    }

    // 4. Extract possible named entities
    extractEntities(message) {

        const entities = {
            transactionCodes: [],
            phoneNumbers: [],
            paybillNumbers: [],
            tillNumbers: [],
            senderIds: []
        };

        // Possible 10-character M-Pesa transaction codes
        const transactionPattern = /\b(?=[A-Z0-9]{10}\b)(?=[A-Z0-9]*[A-Z])(?=[A-Z0-9]*\d)[A-Z0-9]{10}\b/gi;
        // Kenyan mobile phone numbers
        const phonePattern = /\b(?:\+254|0)7\d{8}\b/g;

        // Paybill numbers
        const paybillPattern = /\bpaybill\s*(?:number)?\s*[:#-]?\s*(\d+)\b/gi;

        // Till numbers
        const tillPattern = /\btill\s*(?:number)?\s*[:#-]?\s*(\d+)\b/gi;

        entities.transactionCodes =
            message.match(transactionPattern) || [];

        entities.phoneNumbers =
            message.match(phonePattern) || [];

        entities.paybillNumbers =
            [...message.matchAll(paybillPattern)].map(match => match[1]);

        entities.tillNumbers =
            [...message.matchAll(tillPattern)].map(match => match[1]);

        return entities;
    }

    // 5. Generate bigrams
    generateBigrams(tokens) {
        const bigrams = [];

        for (let i = 0; i < tokens.length - 1; i++) {
            bigrams.push(tokens[i] + " " + tokens[i + 1]);
        }

        return bigrams;
    }

    // 6. Generate trigrams
    generateTrigrams(tokens) {
        const trigrams = [];

        for (let i = 0; i < tokens.length - 2; i++) {
            trigrams.push(
                tokens[i] + " " +
                tokens[i + 1] + " " +
                tokens[i + 2]
            );
        }

        return trigrams;
    }

    // 7. Calculate Term Frequency (TF)
calculateTF(tokens) {
    const frequency = {};

    tokens.forEach(token => {
        frequency[token] = (frequency[token] || 0) + 1;
    });

    const tf = {};

    for (const word in frequency) {
        tf[word] = frequency[word] / tokens.length;
    }

    return tf;
}

// 8. Calculate Inverse Document Frequency (IDF)
calculateIDF(documents) {
    const idf = {};
    const totalDocuments = documents.length;

    const vocabulary = new Set(
        documents.flat()
    );

    vocabulary.forEach(word => {
        const documentFrequency = documents.filter(
            document => document.includes(word)
        ).length;

        idf[word] = Math.log(
            (totalDocuments + 1) /
            (documentFrequency + 1)
        ) + 1;
    });

    return idf;
}

// 9. Generate TF-IDF vectors
calculateTFIDF(tokens, idf) {
    const tf = this.calculateTF(tokens);
    const tfidf = {};

    for (const word in tf) {
        tfidf[word] = tf[word] * (idf[word] || 0);
    }

    return tfidf;
}

// 10. Calculate Cosine Similarity
calculateCosineSimilarity(vectorA, vectorB) {
    const allWords = new Set([
        ...Object.keys(vectorA),
        ...Object.keys(vectorB)
    ]);

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    allWords.forEach(word => {
        const valueA = vectorA[word] || 0;
        const valueB = vectorB[word] || 0;

        dotProduct += valueA * valueB;

        magnitudeA += valueA * valueA;
        magnitudeB += valueB * valueB;
    });

    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }

    return dotProduct /
        (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

// 11. Compare SMS with reference messages
compareWithCorpus(message) {

    // Prepare the reference messages
    const documents = SMS_CORPUS.map(item => {
        const tokens = this.tokenize(item.message);
        const filtered = this.removeStopWords(tokens);
        return this.normalizeWords(filtered);
    });

    // Prepare the incoming SMS
    const queryTokens = this.normalizeWords(
        this.removeStopWords(
            this.tokenize(message)
        )
    );

    // Calculate IDF using the reference corpus
    const idf = this.calculateIDF(documents);

    // Generate the incoming SMS TF-IDF vector
    const queryVector = this.calculateTFIDF(
        queryTokens,
        idf
    );

    // Compare with every reference message
    const comparisons = SMS_CORPUS.map((item, index) => {
        const documentVector = this.calculateTFIDF(
            documents[index],
            idf
        );

        return {
            category: item.category,
            message: item.message,
            similarity: this.calculateCosineSimilarity(
                queryVector,
                documentVector
            )
        };
    });

    // Find the most similar reference message
    comparisons.sort(
        (a, b) => b.similarity - a.similarity
    );

    return {
        bestMatch: comparisons[0],
        comparisons: comparisons
    };
}

// Fuzzy Urgency and Coercion Scoring
calculateUrgency(message) {

    const text = message.toLowerCase();

    const urgencyTerms = [
        "immediately",
        "urgent",
        "now",
        "quickly",
        "act fast",
        "within 24 hours",
        "haraka",
        "sasa hivi",
        "upesi"
    ];

    const coercionTerms = [
        "account blocked",
        "account will be blocked",
        "losing your money",
        "verify immediately",
        "send your pin",
        "account suspended",
        "imefungwa",
        "pesa yako",
        "thibitisha sasa"
    ];

    let urgencyScore = 0;
    let coercionScore = 0;

    urgencyTerms.forEach(term => {
        if (text.includes(term)) {
            urgencyScore += 0.15;
        }
    });

    coercionTerms.forEach(term => {
        if (text.includes(term)) {
            coercionScore += 0.2;
        }
    });

    urgencyScore = Math.min(urgencyScore, 1);
    coercionScore = Math.min(coercionScore, 1);

    return {
        urgency: urgencyScore,
        coercion: coercionScore,
        combinedScore: Math.min(
            (urgencyScore + coercionScore) / 2,
            1
        )
    };
}
    // 7. P
    // rocess the complete SMS
    processMessage(message) {

        const tokens = this.tokenize(message);

        const filteredTokens =
            this.removeStopWords(tokens);

        const normalizedTokens =
            this.normalizeWords(filteredTokens);

            // Detect Kenyan financial terms
const kenyanTerms =
    this.detectKenyanTerms(tokens);
        const entities =
            this.extractEntities(message);

        const bigrams =
            this.generateBigrams(normalizedTokens);

        const trigrams =
            this.generateTrigrams(normalizedTokens);

            // Perform TF-IDF and cosine similarity analysis
const similarityResults =
    this.compareWithCorpus(message);

    const urgencyResults =
    this.calculateUrgency(message);

       return {
    originalMessage: message,
    tokens: tokens,
    kenyanTerms: kenyanTerms,
    filteredTokens: filteredTokens,
    normalizedTokens: normalizedTokens,
    entities: entities,
    bigrams: bigrams,
    trigrams: trigrams,
    similarityResults: similarityResults,
    urgencyResults: urgencyResults
};
    }
}

// Make the engine available to other JavaScript files
window.NLPEngine = NLPEngine;
