/** Decorative road-journal artwork; deliberately independent of recorded GPS data. */
export function RoadArtwork() {
  return (
    <svg className="road-artwork" viewBox="0 0 640 420" fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="1" opacity=".16">
        <path d="M64 86C126 16 182 108 250 51S397 10 458 57S586 105 652 34" />
        <path d="M47 103C122 21 190 128 265 64S406 37 469 76S588 120 661 55" />
        <path d="M31 120C121 35 185 146 275 84S410 59 481 98S585 141 669 82" />
        <path d="M13 137C113 51 182 162 285 105S421 82 490 119S580 157 679 108" />
        <path d="M-10 156C105 66 179 184 292 130S431 108 500 145S585 177 687 136" />
        <path d="M-20 179C94 85 184 205 302 153S442 130 514 169S600 195 700 163" />
        <path d="M-40 205C90 107 187 228 310 177S450 150 529 193S617 212 710 192" />
        <path d="M-49 230C78 131 190 254 320 201S461 173 541 216S628 237 717 221" />
      </g>
      <circle cx="445" cy="107" r="42" fill="#e6a078" />
      <path d="M160 228L280 105L353 186L407 131L543 258L624 178L677 245V420H160Z" fill="#37554a" />
      <path d="M280 105L255 173L285 155L306 171Z M407 131L385 180L409 168L434 188Z" fill="#b3bb9a" opacity=".65" />
      <path d="M112 310L248 210L305 258L372 219L488 301L560 246L666 302V420H112Z" fill="#284438" />
      <path d="M277 420C278 364 542 355 535 316C530 283 382 299 392 267C400 242 456 239 451 222C448 209 419 208 415 196" stroke="#172e28" strokeWidth="57" />
      <path d="M277 420C278 364 542 355 535 316C530 283 382 299 392 267C400 242 456 239 451 222C448 209 419 208 415 196" stroke="#d5c8a8" strokeWidth="1.5" strokeDasharray="9 11" />
      <g stroke="#a5b192" strokeWidth="1.3" opacity=".45">
        <path d="M200 312L200 346M190 336L200 319L210 336M194 327L200 314L206 327" />
        <path d="M570 293V333M558 319L570 300L582 319M563 308L570 294L577 308" />
        <path d="M361 214V238M354 229L361 219L368 229" />
        <path d="M595 357V390M585 380L595 365L605 380M588 370L595 357L602 370" />
      </g>
      <path d="M185 389L199 376L219 387L237 377M508 389L523 376L541 384L555 372" stroke="#849777" strokeWidth="1.4" />
      <g transform="translate(471 315) rotate(-8)" stroke="#f4e9ce" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="0" cy="0" r="9" strokeWidth="3" /><circle cx="40" cy="0" r="9" strokeWidth="3" />
        <path d="M0 0L12-16L25 0H0M12-16H25L32-25L40 0M9-19H19M29-25H36M19-13L27-15" strokeWidth="3" />
        <path d="M17-16L20-23H29L28-15Z" fill="#dc7a51" stroke="#dc7a51" strokeWidth="3" />
      </g>
      <g transform="translate(554 43)" stroke="#d8cba9" strokeWidth="1.4">
        <circle r="22" /><path d="M0-29V-20M0 20V29M-29 0H-20M20 0H29" />
        <path d="M0-13L-4 4L0 1L4 4Z" fill="#d8cba9" /><path d="M0 13L-4-4L0-1L4-4Z" />
      </g>
    </svg>
  )
}

export function MotorcycleArtwork() {
  return (
    <svg viewBox="0 0 360 150" fill="none" aria-hidden="true" focusable="false" className="motorcycle-artwork">
      <path d="M20 127H341" stroke="currentColor" strokeOpacity=".2" strokeDasharray="3 5" />
      <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <circle cx="78" cy="98" r="29" /><circle cx="278" cy="98" r="29" />
        <circle cx="78" cy="98" r="20" strokeWidth="1" opacity=".5" /><circle cx="278" cy="98" r="20" strokeWidth="1" opacity=".5" />
        <path d="M78 98L124 51L157 99H78L114 63M143 99L188 52L226 45L245 97H171M278 98L247 33L226 29M247 33L243 15L225 11M240 15L250 8" />
        <path d="M123 51L106 37H74M62 51L72 37H104L114 48" strokeWidth="6" />
        <path d="M154 48C155 32 181 22 206 31C220 36 222 52 205 58H173C158 59 152 56 154 48Z" fill="#cc623e" stroke="#a64a2d" />
        <path d="M169 66H199V92H169Z M162 94H209L219 105H154Z" fill="#d7d9c9" />
        <path d="M173 73H198M173 80H198M173 87H198" strokeWidth="1.5" />
        <path d="M110 111H217L242 103" strokeWidth="7" /><path d="M118 110H203" stroke="#f7f5ef" strokeWidth="2" />
        <path d="M246 36L264 33L271 55L254 58Z" fill="#e5cf91" />
        <path d="M48 78C57 60 95 55 108 77M248 78C259 61 290 61 304 78M250 56L278 98" />
        <path d="M86 79L108 53M90 71L102 76M94 65L107 71" strokeWidth="2" />
      </g>
    </svg>
  )
}

export function RiderMark() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <path d="M9 30L16 10H24L31 30M12 23H28" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M20 12V17M20 21V25M20 29V33M4 14H11M29 14H36M5 19H9M31 19H35" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}
