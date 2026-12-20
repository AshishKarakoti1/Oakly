import { useState } from "react";

const StoreImage = ({
  src,
  mobileSrc,
  alt = "",
  label = "Image",
  variant = "light",
  priority = false,
  className = "",
}) => {
  const backgrounds = {
    light: "bg-limestone text-graphite",
    grey: "bg-warm-grey text-graphite",
    dark: "bg-graphite text-ivory",
  };

  const [failed, setFailed] = useState(null);
  if (!src || failed === src) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center ${backgrounds[variant]} ${className}`}
      >
        <span className="type-utility opacity-50">
          {label}
        </span>
      </div>
    );
  }

  return (
    <picture>
      {mobileSrc && (
        <source
          media="(max-width: 767px)"
          srcSet={mobileSrc}
        />
      )}

      <img
        src={src}
        onError={() => setFailed(src)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className={`block w-full object-cover ${className}`}
      />
    </picture>
  );
};

export default StoreImage;