import { forwardRef } from 'react';

/** "You can earn ~$X/yr — With N subscribers [slider]" block shared by scenes 3 and 4. */
const Earnings = forwardRef<HTMLDivElement, { className: string; amount: string; subs: string }>(function Earnings({ className, amount, subs }, ref) {
  return (
    <div ref={ref} className={`earn ${className}`} style={{ opacity: 0 }}>
      <div className="k">You can earn</div>
      <div className="big">~$<span className="amt">{amount}</span><small>/yr</small></div>
      <div className="subpill">With <b className="tnum subs">{subs}</b> subscribers <span className="track"><span className="knob" style={{ transform: 'translateX(6.9px)' }} /></span></div>
    </div>
  );
});
export default Earnings;
