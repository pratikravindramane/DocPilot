import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const styles = [
  "min-w-0 wrap-anywhere leading-relaxed [&>*+*]:mt-3",
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mt-1.5 [&_li]:marker:text-accent",
  "[&_:is(h1,h2,h3,h4)]:font-semibold [&_a]:text-accent",
  "[&_code]:rounded [&_code]:bg-soft [&_code]:px-1.5 [&_code]:text-[13px] [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-soft [&_pre]:p-3",
  "[&_table]:block [&_table]:overflow-x-auto [&_:is(th,td)]:border [&_:is(th,td)]:border-line [&_:is(th,td)]:px-2.5 [&_:is(th,td)]:py-1.5",
].join(" ");

export function Markdown({ children }: { children: string }) {
  return (
    <div className={styles}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}