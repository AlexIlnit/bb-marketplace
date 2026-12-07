
import { getAuthorName, getInitials } from "../utils/clubHelpers";

export default function Avatar({ author, size = "md" }) {
  const name = getAuthorName(author);
  const avatar =
    typeof author === "object" ? author?.avatar : null;

  const sizes = {
    sm: "h-9 w-9 text-xs",
    md: "h-11 w-11 text-sm",
    lg: "h-14 w-14 text-base",
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-black text-blue-700 ${sizes[size] || sizes.md}`}
    >
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}
