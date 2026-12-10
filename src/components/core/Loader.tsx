import React from "react";
import { LoadingAnimation } from "assets/animations";
import { Lottie } from "lottie-react";

type Props = {
  title?: string;
  height?: number;
  width?: number;
};

const Loader = ({ title, height = 80, width = 80 }: Props) => {
  return (
    <div className="w-full flex flex-col items-center gap-4">
      <Lottie
        src={LoadingAnimation}
        loop
        autoplay
        style={{ height, width }}
      />
      <h3 className="font-medium tracking-wide text-center">{title}</h3>
    </div>
  );
};

export default Loader;
