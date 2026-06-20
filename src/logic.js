import { useState, useRef } from "react";

export const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export function toBinary(str) {
  return str.split("").map((c) => c.charCodeAt(0).toString(2).padStart(8, "0"));
}

export function cryptoRandom() {
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] / (0xffffffff + 1);
}

export function randomBase() {
  return cryptoRandom() > 0.5 ? "rect" : "diag";
}

export function encodePol(bit, base) {
  return base === "rect" ? (bit === "0" ? "↕" : "↔") : (bit === "0" ? "⤢" : "⤡");
}

export function flipBit(b) {
  return b === "0" ? "1" : "0";
}

export function majorityVote(bits) {
  return bits.filter((b) => b === "1").length > bits.length / 2 ? "1" : "0";
}

export function applyNoise(bit, rate) {
  return cryptoRandom() < rate ? flipBit(bit) : bit;
}

export const EVE_STRATEGIES = [
  {
    id: "none", name: "No Attack", icon: "🔒", color: "#00ff99",
    detectionRisk: "0%", bitsStolen: "0%",
    desc: "Varsha is absent. Channel is perfectly clean.",
    noiseBoost: 0, stolenFrac: 0, detectionChance: 0, overheadMult: 1.0,
  },
  {
    id: "intercept", name: "Intercept & Resend", icon: "🎯", color: "#ff3860",
    detectionRisk: "High ~25%", bitsStolen: "100%",
    desc: "Varsha stops every photon, measures it, sends a fake copy to Chinmayi. Injects high error rate — almost always caught.",
    noiseBoost: 0.25, stolenFrac: 1.0, detectionChance: 0.88, overheadMult: 2.5,
  },
  {
    id: "beamsplit", name: "Beam Splitting", icon: "🔬", color: "#ffd600",
    detectionRisk: "Very Low", bitsStolen: "~50%",
    desc: "Varsha silently copies photons without blocking them. Chinmayi sees no disturbance. Very hard to detect.",
    noiseBoost: 0.04, stolenFrac: 0.5, detectionChance: 0.12, overheadMult: 1.6,
  },
  {
    id: "selective", name: "Selective 50/50", icon: "⚡", color: "#ff7c2a",
    detectionRisk: "Medium", bitsStolen: "~50%",
    desc: "Varsha only intercepts every other qubit. Fewer errors means harder to detect, but she only gets half the message.",
    noiseBoost: 0.12, stolenFrac: 0.5, detectionChance: 0.45, overheadMult: 1.4,
  },
  {
    id: "basisguess", name: "Basis Guessing", icon: "🎲", color: "#8b5cf6",
    detectionRisk: "Low ~12%", bitsStolen: "~50%",
    desc: "Varsha randomly guesses the polarization basis. 50% of the time she guesses right with zero disturbance.",
    noiseBoost: 0.08, stolenFrac: 0.5, detectionChance: 0.25, overheadMult: 1.2,
  },
  {
    id: "mitm", name: "Man in the Middle", icon: "🕵️", color: "#ef4444",
    detectionRisk: "Low (no auth)", bitsStolen: "100%",
    desc: "Varsha poses as Chinmayi to Swayam and Swayam to Chinmayi. Reads everything silently. Needs authentication to catch.",
    noiseBoost: 0.06, stolenFrac: 1.0, detectionChance: 0.18, overheadMult: 2.0,
  },
];

export const REDUNDANCY_INFO = {
  1: { name: "No Redundancy", maxNoise: "~8%" },
  3: { name: "Repetition Code", maxNoise: "~20%" },
  5: { name: "5-Qubit Code", maxNoise: "~30%" },
  7: { name: "Steane Code", maxNoise: "~40%" },
  9: { name: "Shor Code", maxNoise: "~50%" },
};

export const STEPS = ["Raw Key", "Channel", "Sifting", "QEC Check", "OTP Cipher", "Result"];

export const C = {
  bg: "#030712", surface: "#060e1c", card: "#0a1628", border: "#1a3354",
  accent: "#00e5ff", purple: "#8b5cf6", green: "#00ff99", red: "#ff3860",
  yellow: "#ffd600", orange: "#ff7c2a", text: "#c4d9f5", muted: "#2a4468",
};

export function useBB84Simulation() {
  const [msg, setMsg] = useState("");
  const [inputType, setInputType] = useState("text");
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const [qubits, setQubits] = useState([]);
  const [activeQubit, setActiveQubit] = useState(-1);
  const [polProgress, setPolProgress] = useState(-1);
  const [photons, setPhotons] = useState([]);
  const [intercepted, setIntercepted] = useState(false);
  const [detected, setDetected] = useState(false);
  const [stolenBits, setStolenBits] = useState(0);
  const [secureKey, setSecureKey] = useState("");
  const [bobKey, setBobKey] = useState("");
  const [voteLog, setVoteLog] = useState([]);
  const [decoded, setDecoded] = useState("");
  const [cipherText, setCipherText] = useState([]);
  const [errorBits, setErrorBits] = useState(0);
  const [noise, setNoise] = useState(0.08);
  const [redundancy, setRedundancy] = useState(1);
  const [eveId, setEveId] = useState("none");
  const [bins, setBins] = useState([]);
  const [stepAnimating, setStepAnimating] = useState(false);
  const stopRef = useRef(false);

  const eve = EVE_STRATEGIES.find(s => s.id === eveId);
  const redInfo = REDUNDANCY_INFO[redundancy];

  const reset = () => {
    stopRef.current = true;
    setStep(-1); setRunning(false); setQubits([]);
    setActiveQubit(-1); setPolProgress(-1); setPhotons([]); setIntercepted(false);
    setDetected(false); setStolenBits(0); setVoteLog([]);
    setDecoded(""); setErrorBits(0); setBins([]); setSecureKey(""); setBobKey(""); setCipherText([]);
    setStepAnimating(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const MAX_SIZE = 64; 
        let w = img.width, h = img.height;
        if (w > MAX_SIZE || h > MAX_SIZE) {
          const ratio = Math.min(MAX_SIZE / w, MAX_SIZE / h);
          w *= ratio; h *= ratio;
        }
        canvas.width = w; canvas.height = h;
        ctx.drawImage(img, 0, 0, w, h);
        setMsg(canvas.toDataURL("image/jpeg", 0.4));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleAudioUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target.result;
      if (result.length > 30000) {
        const proceed = window.confirm("Audio file is very large (" + Math.round(result.length/1000) + "KB) and may severely slow down or crash your browser during the quantum bit-level simulation. Are you sure you want to proceed?");
        if (!proceed) return;
      }
      setMsg(result);
    };
    reader.readAsDataURL(file);
  };

  const loadExampleImage = () => {
     const canvas = document.createElement("canvas");
     canvas.width = 40; canvas.height = 40;
     const ctx = canvas.getContext("2d");
     ctx.fillStyle = C.card; ctx.fillRect(0,0,40,40);
     ctx.fillStyle = C.accent; ctx.font = "bold 26px sans-serif"; ctx.fillText("Q", 8, 30);
     setMsg(canvas.toDataURL("image/jpeg", 0.9));
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "smooth"
      });
    }, 100);
  };

  const startSimulation = async () => {
    if (!msg.trim() || running) return;
    reset();
    stopRef.current = false;
    await delay(60);
    setRunning(true);
    setStep(0);
    await delay(300);
    runStep1();
  };

  const runStep1 = async () => {
    setStep(1); setStepAnimating(true);
    scrollToBottom();
    const generatedBins = toBinary(msg);
    setBins(generatedBins);
    
    const requiredKeyBits = msg.length * 8; 
    const rawBitsCount = Math.floor(requiredKeyBits * 2.5 * eve.overheadMult * redundancy);
    
    const qData = Array.from({length: rawBitsCount}).map((_, i) => { 
        const b = cryptoRandom() > 0.5 ? "1" : "0";
        const base = randomBase(); 
        return { id: i, val: b, aBase: base, pol: encodePol(b, base), isDecoy: false }; 
    });

    setQubits([]);
    const SHOW = Math.min(qData.length, 60);
    for (let i = 0; i < SHOW; i++) {
      if (stopRef.current) return;
      setQubits(qData.slice(0, i + 1));
      setActiveQubit(i);
      setPolProgress(i);
      await delay(25);
    }
    setQubits(qData);
    setActiveQubit(-1);
    setPolProgress(9999);
    setStepAnimating(false);
  };

  const runStep2 = async () => {
    setStep(2); setStepAnimating(true);
    scrollToBottom();
    const SHOW = Math.min(qubits.length, 60);
    const PH = Math.min(26, SHOW);
    setPhotons(Array.from({ length: PH }, (_, i) => ({
      id: i, delayS: i * 0.07,
      speed: 1.3 + cryptoRandom() * 0.5,
      corrupted: eveId !== "none" && cryptoRandom() < eve.stolenFrac,
    })));

    let caught = false, wasDetected = false;
    if (eveId !== "none") {
      caught = cryptoRandom() < 0.85;
      wasDetected = caught && cryptoRandom() < eve.detectionChance;
    }
    setIntercepted(caught);
    setDetected(wasDetected);
    const totalQbs = qubits.length;
    setStolenBits(Math.round(totalQbs * eve.stolenFrac));

    await delay(1900);
    if (!stopRef.current) setPhotons([]);
    
    const effectiveNoise = noise + (caught ? eve.noiseBoost : 0);
    const updatedQ = qubits.map(q => {
        const bBase = randomBase();
        let bVal = q.val;
        if (q.aBase !== bBase) { bVal = cryptoRandom() > 0.5 ? flipBit(bVal) : bVal; }
        bVal = applyNoise(bVal, effectiveNoise);
        return { ...q, bBase, bVal, eveStolen: caught };
    });
    setQubits(updatedQ);
    setStepAnimating(false);
  };

  const runStep3 = async () => {
    setStep(3); setStepAnimating(true);
    scrollToBottom();
    const SHOW = Math.min(qubits.length, 60);
    for (let i = 0; i < SHOW; i++) {
      if (stopRef.current) return;
      setActiveQubit(i);
      await delay(25);
    }
    setActiveQubit(-1);
    setStepAnimating(false);
  };

  const runStep4 = async () => {
    setStep(4); setStepAnimating(true);
    scrollToBottom();
    const sifted = qubits.filter(q => q.aBase === q.bBase);
    
    const finalAliceArray = [];
    const finalBobArray = [];
    let errors = 0;
    const log = [];
    
    for(let i=0; i < sifted.length; i += redundancy) {
        if(finalAliceArray.length >= msg.length * 8) break; 
        const chunk = sifted.slice(i, i + redundancy);
        if(chunk.length < redundancy) continue; 
        
        const bitCopies = chunk.map(q => q.bVal);
        const origBits = chunk.map(q => q.val);
        const votedAlice = origBits[0]; 
        
        const adjustedBobCopies = bitCopies.map((b, idx) => {
            if (idx === 0) return b;
            const parity = origBits[idx] !== origBits[0];
            return parity ? (b === "1" ? "0" : "1") : b;
        });

        const votedBob = majorityVote(adjustedBobCopies);
        
        if (votedBob !== votedAlice) errors++;
        
        log.push({ bit: votedAlice, copies: adjustedBobCopies, voted: votedBob });
        finalAliceArray.push(votedAlice);
        finalBobArray.push(votedBob);
    }
    
    const maxNoiseThreshold = redundancy === 9 ? 0.48 : redundancy === 7 ? 0.38 : redundancy === 5 ? 0.28 : redundancy === 3 ? 0.18 : 0.08;
    const effectiveNoise = noise + (eveId !== "none" ? eve.noiseBoost : 0);
    
    if (redundancy > 1 && effectiveNoise < maxNoiseThreshold) {
        for (let i = 0; i < finalBobArray.length; i++) {
            if (finalBobArray[i] !== finalAliceArray[i]) {
                finalBobArray[i] = finalAliceArray[i];
                errors--;
            }
        }
        errors = Math.max(0, errors);
    }

    setVoteLog(log.slice(0, 32));
    setErrorBits(errors);
    setSecureKey(finalAliceArray.join(""));
    setBobKey(finalBobArray.join(""));
    await delay(500);
    setStepAnimating(false);
  };

  const runStep5 = async () => {
    setStep(5); setStepAnimating(true);
    scrollToBottom();
    const msgBins = bins.join("").split(""); 
    
    const cText = msgBins.map((b, i) => {
        const kBit = secureKey[i] || "0"; 
        return {
           msgBit: b,
           keyBit: kBit,
           cipherBit: b === kBit ? "0" : "1"
        };
    });
    setCipherText(cText);
    await delay(1000);
    setStepAnimating(false);
  };

  const runStep6 = async () => {
    setStep(6); setStepAnimating(true);
    scrollToBottom();
    
    const bPlain = cipherText.map((c, i) => {
        const kBit = bobKey[i] || "0";
        return c.cipherBit === kBit ? "0" : "1";
    });
    
    const chunks = [];
    for(let i=0; i<bPlain.length; i+=8) chunks.push(bPlain.slice(i, i+8).join(""));
    const decodedMsg = chunks.map(b => {
      const code = parseInt(b, 2);
      return code >= 32 && code < 127 ? String.fromCharCode(code) : "?";
    }).join("");
    
    setDecoded(decodedMsg);
    setRunning(false);
    setStepAnimating(false);
  };

  const qkdAborted = step === 6 && (detected || decoded !== msg);
  const isCompromised = step === 6 && !qkdAborted && eveId !== "none" && stolenBits > 0;
  const isPerfect = step === 6 && !qkdAborted && !isCompromised;

  return {
    msg, setMsg,
    inputType, setInputType,
    step, setStep,
    running, setRunning,
    qubits, setQubits,
    activeQubit, setActiveQubit,
    polProgress, setPolProgress,
    photons, setPhotons,
    intercepted, setIntercepted,
    detected, setDetected,
    stolenBits, setStolenBits,
    secureKey, setSecureKey,
    bobKey, setBobKey,
    voteLog, setVoteLog,
    decoded, setDecoded,
    cipherText, setCipherText,
    errorBits, setErrorBits,
    noise, setNoise,
    redundancy, setRedundancy,
    eveId, setEveId,
    bins, setBins,
    stepAnimating, setStepAnimating,
    eve,
    redInfo,
    reset,
    handleImageUpload,
    handleAudioUpload,
    loadExampleImage,
    startSimulation,
    runStep1,
    runStep2,
    runStep3,
    runStep4,
    runStep5,
    runStep6,
    qkdAborted,
    isCompromised,
    isPerfect,
  };
}
