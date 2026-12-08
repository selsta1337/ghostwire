export function CodePenBackground() {
  return (
    <div className="gw-codepen-bg absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="gw-codepen-fallback absolute inset-0" />
      <iframe
        className="absolute inset-0 h-[112%] w-[112%] border-0 opacity-45"
        src="https://codepen.io/cliffpyles/full/01a21e9d-6378-701a-94e8-4b1d03220c34"
        title=""
        loading="eager"
        tabIndex={-1}
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
