import React from "react";
import { Wifi } from "lucide-react";
import "./card.css";

export default function CardReveal() {
  return (
    <div className="scene-root" data-testid="card-reveal-page">
      {/* Visual grain and vignette layers */}
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />

      {/* Main wrapper executing the 13s CSS unboxing/reveal loop */}
      <div className="stage-loop">
        {/* Surface (Phase 1) */}
        <div className="surface-loop" />

        {/* Box Wrap */}
        <div className="box-wrap-loop">
          <div className="box-shadow" />
          <div className="box-outer">
            <div className="box-sleeve-loop">
              <div className="sleeve-tab" />
              <div className="sleeve-emboss">AMERICAN EXPRESS</div>
            </div>

            <div className="box-tray">
              <div className="tray-slot" />
              <div className="card-in-slot-loop" />
            </div>
          </div>
        </div>

        {/* Floating Card Scene */}
        <div className="card-scene-loop">
          <div className="card-orbit-loop">
            <div className="card">
              {/* Front Face */}
              <div className="card-face card-front">
                <div className="card-shine" />
                <div className="card-noise" />
                <div className="card-strip" />

                <div className="card-top">
                  <div className="brand-mark" aria-label="american express mark">
                    <span className="ring ring-a" />
                    <span className="ring ring-b" />
                  </div>
                  <div className="brand-name">american express</div>
                </div>

                <div className="card-number">
                  <span>4032</span>
                  <span>7782</span>
                  <span>0824</span>
                  <span>6661</span>
                </div>

                <div className="card-bottom">
                  <div className="card-holder">JIMMY SULLIVAN</div>
                  <div className="card-icons">
                    <div className="chip">
                      <div className="chip-lines" />
                    </div>
                    <Wifi className="wifi" strokeWidth={1.4} />
                  </div>
                </div>
              </div>

              {/* Back Face */}
              <div className="card-face card-back">
                <div className="card-shine" />
                <div className="card-noise" />
                <div className="magstripe" />

                <div className="back-row">
                  <div className="back-col">
                    <div className="back-label">EXPIRATION</div>
                    <div className="back-value">08 / 29</div>
                  </div>
                  <div className="back-col">
                    <div className="back-label">CVV</div>
                    <div className="back-value">•••</div>
                  </div>
                </div>

                <div className="back-foot">
                  <div className="back-info">INFO: www.americanexpress.com</div>
                  <div className="brand-name back-brand">american express</div>
                </div>
              </div>

              {/* Card Edges for 3D depth thickness */}
              <div className="card-edge card-edge-top" />
              <div className="card-edge card-edge-bottom" />
              <div className="card-edge card-edge-left" />
              <div className="card-edge card-edge-right" />
            </div>

            <div className="card-shadow-loop" />
          </div>
        </div>
      </div>

      {/* HUD display */}
      <div className="hud" data-testid="hud-caption">
        <span className="hud-dot" />
        <span>american express — the reveal</span>
      </div>
    </div>
  );
}
