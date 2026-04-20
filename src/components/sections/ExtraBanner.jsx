import React from "react";
import ImageComponent from "../shared/ImageComponent";

const ExtraBanner = (banner) => {
  return (
    <section className="w-full bg-white py-16 px-4 md:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div
          className="relative w-full overflow-hidden h-[280px] lg:h-[460px] rounded-xl cursor-pointer bg-white border border-gray-300 p-2 shadow-sm hover:shadow-lg transition-all"
        >
          <ImageComponent
            src={banner.image}
            alt={banner.headline}
            width={1200}
            height={500}
            className="w-full h-full object-cover rounded-xl"
          />
        </div>
      </div>
    </section>
  );
};

export default ExtraBanner;
