const lines = ["STAND-IN UNIT", "AGENT MENU", "GREYBOX", "STAND-IN UNIT", "AGENT MENU"];

function Strip({ className }: { className: string }) {
  // The artwork appears twice and scrolls by exactly half, so the loop has no seam.
  const art = (key: string) => (
    <div className="strip-art" key={key}>
      <i className="disc" /><b>UNIT</b><i className="block" /><i className="star" />
      <i className="disc" /><b>0X9</b><i className="block tall" /><i className="star" />
    </div>
  );
  return (
    <div className={`strip ${className}`}>
      <div className="strip-scroll">{art("a")}{art("b")}</div>
    </div>
  );
}

export function Backdrop({ showStrips }: { showStrips: boolean }) {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="lettering">
        {lines.map((l, i) => <span key={i}>{l} {l}</span>)}
      </div>
      {showStrips && (
        <div className="strips">
          <Strip className="film" />
          <Strip className="light" />
          <Strip className="dark" />
        </div>
      )}
    </div>
  );
}
