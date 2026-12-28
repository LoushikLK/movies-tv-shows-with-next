import React from "react";
import ContentContainer from "./ContentContainer";
import type { MediaType } from "types/tmdb";

interface OttProvider {
  id: string;
  name: string;
  providerId: string;
}

const OTT_PROVIDERS: OttProvider[] = [
  { id: "netflix", name: "Netflix", providerId: "8" },
  { id: "prime", name: "Prime Video", providerId: "9" },
  { id: "disney", name: "Disney+", providerId: "337" },
  { id: "max", name: "Max", providerId: "1899" },
  { id: "appletv", name: "Apple TV+", providerId: "350" },
];

interface OttProviderSectionProps {
  mediaType: MediaType;
}

const OttProviderSection: React.FC<OttProviderSectionProps> = ({
  mediaType,
}) => {
  const label = mediaType === "tv" ? "TV Shows" : "Movies";

  return (
    <>
      {OTT_PROVIDERS.map((provider) => (
        <ContentContainer
          key={`${mediaType}-${provider.id}`}
          path={`/api/tmdb/discover?type=${mediaType}&category=discover&watchProvider=${provider.providerId}&watchRegion=US&page=1`}
          title={`${provider.name} ${label}`}
        />
      ))}
    </>
  );
};

export default OttProviderSection;
