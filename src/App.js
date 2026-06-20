import React from "react";
import "./App.css";
import { useBB84Simulation, EVE_STRATEGIES, STEPS, C } from "./logic";
import { Card, Btn, Stat, NodeCircle, VoteRow, QubitGrid } from "./components";

export default function App() {
  const {
    msg, setMsg,
    inputType, setInputType,
    step,
    running,
    qubits,
    activeQubit,
    polProgress,
    photons,
    intercepted,
    detected,
    stolenBits,
    secureKey,
    bobKey,
    voteLog,
    decoded,
    cipherText,
    errorBits,
    noise, setNoise,
    redundancy, setRedundancy,
    eveId, setEveId,
    bins,
    stepAnimating,
    eve,
    redInfo,
    reset,
    handleImageUpload,
    handleAudioUpload,
    loadExampleImage,
    startSimulation,
    runStep2,
    runStep3,
    runStep4,
    runStep5,
    runStep6,
    qkdAborted,
    isCompromised,
  } = useBB84Simulation();

  return (
    <div className="app-container">
      {/* header */}
      <header className="app-header">
        <div>
          <div className="header-subtitle">Real-World Cryptography</div>
          <h1 className="header-title">QuantumHide — Secure BB84 Protocol</h1>
        </div>
        <div className="header-badges">
          {["Hardware TRNG", "Key Exchange", "One-Time Pad", "QEC Math"].map(t => (
            <div key={t} className="header-badge">{t}</div>
          ))}
        </div>
      </header>

      <main className="app-content">
        {/* config */}
        <Card label="Configuration">
          {/* message */}
          <div style={{ marginBottom: 20 }}>
            <div className="config-header-row">
              <div className="config-header-title">Secret Message Payload</div>
              <div className="input-type-btn-container">
                {["Text", "Image", "Audio"].map(t => (
                  <button
                    key={t}
                    onClick={() => { setInputType(t.toLowerCase()); setMsg(""); }}
                    className={`input-type-btn ${inputType === t.toLowerCase() ? 'active' : ''}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-row">
              {inputType === "text" && (
                <input
                  value={msg}
                  onChange={e => setMsg(e.target.value.slice(0, 16))}
                  onKeyDown={e => e.key === "Enter" && startSimulation()}
                  placeholder="Type your secret (max 16 chars)…"
                  disabled={running}
                  className="secret-text-input"
                />
              )}
              {inputType === "image" && (
                <div className="file-input-preview-box">
                  <input type="file" accept="image/*" onChange={handleImageUpload} disabled={running} className="file-input-field" />
                  {msg && <img src={msg} alt="preview" className="image-preview-thumbnail" />}
                  <Btn onClick={loadExampleImage} disabled={running} color={C.purple}>Example</Btn>
                </div>
              )}
              {inputType === "audio" && (
                <div className="file-input-preview-box">
                  <input type="file" accept="audio/*" onChange={handleAudioUpload} disabled={running} className="file-input-field" />
                  {msg && <audio src={msg} controls className="audio-preview-element" />}
                </div>
              )}

              <Btn onClick={startSimulation} disabled={running || !msg.trim()} color={C.accent}>
                {running ? "● In Progress…" : "▶  Start Cryptographic Handshake"}
              </Btn>
              <Btn onClick={reset} color={C.muted}>↺</Btn>
            </div>
          </div>

          {/* redundancy */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, letterSpacing: 3, color: 'var(--c-muted)', marginBottom: 10, textTransform: "uppercase" }}>
              Quantum Error Correction (QEC) · <span style={{ color: 'var(--c-purple)' }}>{redInfo.name}</span>
            </div>
            <div className="qec-buttons-container">
              {[1, 3, 5, 7, 9].map(r => (
                <button
                  key={r}
                  onClick={() => setRedundancy(r)}
                  className={`qec-btn ${redundancy === r ? 'active' : ''}`}
                >
                  {r}x
                </button>
              ))}
            </div>
            {msg.length > 0 && (
              <div style={{ fontSize: 13, color: 'var(--c-muted)' }}>
                Raw Qubits generated globally: <span style={{ color: 'var(--c-accent)' }}>{Math.floor(msg.length * 8 * 2 * eve.overheadMult * redundancy)}</span> to establish a <span style={{color: 'var(--c-green)'}}>{msg.length * 8} bit</span> symmetric key.
              </div>
            )}
          </div>

          {/* noise */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 12, letterSpacing: 3, color: 'var(--c-muted)', marginBottom: 8, textTransform: "uppercase" }}>
              Channel Noise (QBER base) · <span style={{ color: noise > 0.2 ? 'var(--c-red)' : 'var(--c-yellow)' }}>{Math.round(noise * 100)}%</span>
            </div>
            <div className="noise-slider-container">
              <input type="range" min={0} max={0.5} step={0.02} value={noise}
                onChange={e => setNoise(+e.target.value)}
                className="noise-slider" />
              {[["Low", 0.05, 'var(--c-green)'], ["Med", 0.15, 'var(--c-yellow)'], ["High", 0.35, 'var(--c-red)']].map(([l, v, col]) => (
                <button key={l} onClick={() => setNoise(v)} className="noise-preset-btn" style={{ color: col }}>{l}</button>
              ))}
            </div>
          </div>

          {/* EVE */}
          <div>
            <div style={{ fontSize: 12, letterSpacing: 3, color: 'var(--c-muted)', marginBottom: 12, textTransform: "uppercase" }}>Varsha's Attack Strategy</div>
            <div className="eve-strategies-grid">
              {EVE_STRATEGIES.map(s => (
                <button key={s.id} onClick={() => setEveId(s.id)} className="eve-strategy-card" style={{
                  background: eveId === s.id ? `${s.color}18` : 'var(--c-card)',
                  border: `2px solid ${eveId === s.id ? s.color : 'var(--c-border)'}`,
                  boxShadow: eveId === s.id ? `0 0 14px ${s.color}33` : "none",
                }}>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: eveId === s.id ? s.color : 'var(--c-text)', marginBottom: 6 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--c-muted)', lineHeight: 1.5 }}>
                    Risk: {s.detectionRisk}<br />Stolen: {s.bitsStolen}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* step progress */}
        {step >= 0 && (
          <div className="step-progress-row">
            {STEPS.map((s, i) => {
              const done = step > i + 1, active = step === i + 1;
              return (
                <div key={i} className={`step-progress-badge ${done ? 'done' : active ? 'active' : ''}`}>
                  {done ? "✓ " : active ? "● " : `${i + 1}. `}{s}
                </div>
              );
            })}
          </div>
        )}

        {/* Step 1 */}
        {step >= 1 && qubits.length > 0 && (
          <Card label={`Step 1 — Raw Master Key Generation`} color={C.accent}>
            <div style={{ fontSize: 13, color: 'var(--c-muted)', marginBottom: 14 }}>Swayam generates thousands of physically random bits and assigns random BB84 polarizations to them via TRNG.</div>
            <QubitGrid qubits={qubits} activeIdx={step === 1 ? activeQubit : -1} showPol={true} step={1} polProgress={step === 1 ? polProgress : 9999} />
            {step === 1 && (
              <div className="step-nav-footer">
                <Btn onClick={runStep2} disabled={stepAnimating} color={C.accent}>Next: Channel Transmission</Btn>
              </div>
            )}
          </Card>
        )}

        {/* Step 2 */}
        {step >= 2 && (
          <Card label="Step 2 — Quantum Channel Transmission" color={C.purple}>
            <div style={{ fontSize: 13, color: 'var(--c-muted)', marginBottom: 14 }}>Photons travel from Swayam to Chinmayi. Chinmayi randomly guesses measurement bases. Physics Engine applied.</div>

            <div className="photon-simulation-area">
              <div className="photon-transmission-line" style={{ background: `linear-gradient(90deg, ${C.accent}66, ${eve.color}66)` }} />
              <div style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)" }}>
                <NodeCircle label="SWAYAM" sub="Sender" color={C.accent} />
              </div>
              <div style={{ position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)" }}>
                <NodeCircle label="CHINMAYI" sub="Receiver" color={C.green} />
              </div>
              {eveId !== "none" && (
                <div className="eve-status-indicator">
                  <div className="eve-active-pill" style={{
                    background: `${eve.color}22`,
                    border: `1px solid ${eve.color}`,
                    color: eve.color,
                    boxShadow: intercepted ? `0 0 18px ${eve.color}66` : "none",
                    animation: intercepted && step === 2 ? "pulse 0.9s ease infinite" : "none"
                  }}>
                    {eve.icon} VARSHA — {eve.name}
                  </div>
                  {intercepted && step === 2 && <div className="eve-blink-text" style={{ color: eve.color }}>⚡ ACTIVE</div>}
                </div>
              )}
              {photons.map(p => (
                <div key={p.id} className="photon-particle" style={{
                  background: p.corrupted ? C.red : C.accent,
                  boxShadow: `0 0 10px ${p.corrupted ? C.red : C.accent}, 0 0 22px ${p.corrupted ? C.red : C.accent}55`,
                  animation: `photonTravel ${p.speed}s linear forwards`,
                  animationDelay: `${p.delayS}s`,
                }} />
              ))}
            </div>

            {step === 2 && (
              <div className="step-nav-footer">
                <Btn onClick={runStep3} disabled={stepAnimating} color={C.accent}>Next: Sifting Phase</Btn>
              </div>
            )}
          </Card>
        )}

        {/* Step 3 */}
        {step >= 3 && (
          <Card label="Step 3 — Public Sifting Phase" color={C.orange}>
            <div style={{ fontSize: 13, color: 'var(--c-muted)', marginBottom: 14 }}>Swayam and Chinmayi compare their bases. All mismatched bases are discarded entirely. (Matches remain brightly lit).</div>
            <QubitGrid qubits={qubits} activeIdx={step === 3 ? activeQubit : -1} showPol={true} step={3} />
            {step === 3 && (
              <div className="step-nav-footer">
                <Btn onClick={runStep4} disabled={stepAnimating} color={C.accent}>Next: Parameter Estimate & QEC</Btn>
              </div>
            )}
          </Card>
        )}

        {/* Step 4 */}
        {step >= 4 && secureKey.length > 0 && (
          <Card label={`Step 4 — Error Check & Privacy Amplification`} color={C.yellow}>
            <div style={{ fontSize: 13, color: 'var(--c-muted)', marginBottom: 14 }}>
              Sifted bits are checked and corrected using {redundancy}x block codes. The surviving bits form the final Perfect Symmetric Key.
            </div>
            {redundancy > 1 && (
              <div className="vote-log-list">
                {voteLog.map((v, i) => <VoteRow key={i} index={i} bit={v.bit} copies={v.copies} voted={v.voted} />)}
              </div>
            )}
            <div className="statistics-grid" style={{ opacity: 0, animation: "slideFadeIn 0.5s ease-out forwards", animationDelay: "0.2s" }}>
              <Stat label="Raw Qubits" value={qubits.length} color={C.accent} />
              <Stat label="Sifted Bits" value={qubits.filter(q=>q.aBase===q.bBase).length} color={C.orange} />
              <Stat label="Uncorrected Key Errors" value={errorBits} color={errorBits === 0 ? C.green : C.red} />
              <Stat label="Final Secure Key length" value={secureKey.length} color={C.green} />
            </div>
            {step === 4 && (
              <div className="step-nav-footer">
                <Btn onClick={runStep5} disabled={stepAnimating} color={C.accent}>Next: Encrypt Message</Btn>
              </div>
            )}
          </Card>
        )}

        {/* Step 5 */}
        {step >= 5 && cipherText.length > 0 && (
          <Card label="Step 5 — One-Time Pad Encryption (AES equivalent)" color={C.purple}>
             <div style={{ fontSize: 13, color: 'var(--c-muted)', marginBottom: 14 }}>Swayam mathematically encrypts the secret message using the new quantum key via bitwise XOR (Message ⊕ Key = Cipher).</div>
             
             <div className="cipher-grid">
              {cipherText.slice(0, 80).map((cObj, i) => (
                <div key={i} className="cipher-cell" style={{ animationDelay: `${i * 0.02}s` }}>
                  <div className="cipher-cell-label">Msg: <span style={{color: C.accent}}>{cObj.msgBit}</span></div>
                  <div className="cipher-cell-label">Key: <span style={{color: C.green}}>{cObj.keyBit}</span></div>
                  <div className="cipher-bit-value">{cObj.cipherBit}</div>
                </div>
              ))}
              {cipherText.length > 80 && <div className="cipher-more-text">+{cipherText.length - 80} more</div>}
            </div>

             {step === 5 && (
              <div className="step-nav-footer">
                <Btn onClick={runStep6} disabled={stepAnimating} color={C.accent}>Next: Transmit & Decrypt</Btn>
              </div>
            )}
          </Card>
        )}

        {/* Step 6 */}
        {step === 6 && decoded && (
          <Card label="Step 6 — Classical Public Transmission & Result" color={qkdAborted ? C.red : isCompromised ? C.yellow : C.green}>
            <div className="results-comparison-row">
              <div className="result-card-column" style={{ animationDelay: "0.1s" }}>
                <div style={{ fontSize: 12, color: 'var(--c-muted)', letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>Original Sent</div>
                <div className="result-payload-display result-original-sent-box" style={{ animationDelay: "0.4s" }}>
                  {inputType === "text" && msg}
                  {inputType === "image" && <img src={msg} alt="original" className="result-image-preview" />}
                  {inputType === "audio" && <audio src={msg} controls className="result-audio-player" />}
                </div>
              </div>
              <div className="result-arrow-separator" style={{ animationDelay: "0.6s" }}>→</div>
              <div className="result-card-column" style={{ animationDelay: "0.3s" }}>
                <div style={{ fontSize: 12, color: 'var(--c-muted)', letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>Decrypted Output</div>
                <div className="result-payload-display result-decrypted-box" style={{
                  animationDelay: "0.8s",
                  color: !qkdAborted ? C.green : C.red,
                  background: !qkdAborted ? 'rgba(0, 255, 153, 0.07)' : 'rgba(255, 56, 96, 0.07)',
                  border: `1px solid ${!qkdAborted ? 'rgba(0, 255, 153, 0.2)' : 'rgba(255, 56, 96, 0.2)'}`
                }}>
                  {inputType === "text" && decoded}
                  {inputType === "image" && <img src={decoded} alt="decrypted" className="result-image-preview" />}
                  {inputType === "audio" && <audio src={decoded} controls className="result-audio-player" />}
                </div>
              </div>
            </div>
            
            <div className="statistics-grid" style={{ opacity: 0, animation: "slideFadeIn 0.6s ease-out forwards", animationDelay: "1.4s" }}>
              <Stat label="Total Key Entropy" value={`${secureKey.length} bits`} color={C.green} />
              <Stat label="Attacker Detected At QEC" value={detected ? "YES" : eveId === "none" ? "N/A" : "NO"} color={detected ? C.red : eveId === "none" ? C.muted : C.yellow} />
              <Stat 
                label="Final QKD Status" 
                value={qkdAborted ? (detected ? "ABORTED (ATTACKER DETECTED)" : "ABORTED (HIGH ERRORS)") : isCompromised ? "COMPROMISED (SILENT LEAK)" : "PERFECT SECURE KEY"} 
                color={qkdAborted ? C.red : isCompromised ? C.yellow : C.green} 
              />
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
