export default function PullQuote({
  text,
  author,
  role,
}: {
  text: string;
  author?: string;
  role?: string;
}) {
  return (
    <blockquote className="pull-quote my-12 py-8 px-6 md:px-10 border-l-4 border-[#F5C400] bg-[#F4F4F2] rounded-r-2xl">
      <span className="block text-6xl text-[#F5C400]/30 font-serif leading-none mb-2">&ldquo;</span>
      <p className="text-xl md:text-2xl font-medium leading-snug text-black mb-4">{text}</p>
      {(author || role) && (
        <footer className="text-[#F5C400] font-semibold text-sm">
          {author}
          {author && role && ' — '}
          {role && <span className="text-[#333333] font-normal">{role}</span>}
        </footer>
      )}
    </blockquote>
  );
}
