import { useEffect, useMemo, useState } from "react";
import ApiService from "../service/ApiService";

const AvatarImage = ({
  avatar,
  type = "student",
  alt = "Avatar",
  className = "",
  style = {},
  ...props
}) => {
  const sources = useMemo(
    () =>
      type === "account"
        ? ApiService.getAccountAvatarSources(avatar)
        : ApiService.getStudentAvatarSources(avatar),
    [avatar, type]
  );
  const [sourceIndex, setSourceIndex] = useState(0);

  useEffect(() => {
    setSourceIndex(0);
  }, [sources]);

  const handleError = (event) => {
    if (sourceIndex < sources.length - 1) {
      setSourceIndex((index) => index + 1);
    } else {
      event.currentTarget.onerror = null;
    }
  };

  return (
    <img
      src={sources[sourceIndex] || "/user.jpg"}
      alt={alt}
      className={className}
      style={style}
      onError={handleError}
      {...props}
    />
  );
};

export default AvatarImage;
