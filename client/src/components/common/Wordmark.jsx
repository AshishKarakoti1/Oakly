const Wordmark = ({ className = "" }) => {
  return (
    <svg
      viewBox="0 0 372 80"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Oakly"
    >
      {/* O */}
      <path
        fillRule="evenodd"
        d="
          M40 0
          C16 0 0 16 0 40
          C0 64 16 80 40 80
          C64 80 80 64 80 40
          C80 16 64 0 40 0
          Z

          M40 18
          C52 18 59 27 59 40
          C59 53 52 62 40 62
          C28 62 21 53 21 40
          C21 27 28 18 40 18
          Z
        "
      />

      {/* A */}
      <path
        fillRule="evenodd"
        d="
          M103 2
          H130
          L159 78
          H136
          L132 65
          H101
          L97 78
          H75
          Z

          M106 49
          H127
          L116.5 19
          Z
        "
      />

      {/* K */}
      <path
        d="
          M162 2
          H183
          V32
          L209 2
          H235
          L203 37
          L237 78
          H210
          L189 51
          L183 57
          V78
          H162
          Z
        "
      />

      {/* L */}
      <path
        d="
          M240 2
          H261
          V60
          H301
          V78
          H240
          Z
        "
      />

      {/* Y */}
      <path
        d="
          M286 2
          H310
          L329 32
          L348 2
          H372
          L340 51
          V78
          H318
          V51
          Z
        "
      />
    </svg>
  );
};

export default Wordmark;