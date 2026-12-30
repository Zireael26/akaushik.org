/** The last few short words of a title, kept on one line so that "it" or "a hook" never stands alone. */
function split(title: string): [string, string] {
  const words = title.split(' ');
  let tail = words.pop() ?? '';
  while (tail.length < (tail.includes(' ') ? 7 : 6) && words.length > 2) tail = `${words.pop()} ${tail}`;
  return tail.includes(' ') ? [`${words.join(' ')} `, tail] : [title, ''];
}

/** A title for the screen. The browser picks the line breaks, but a command keeps its flag: "git -C". */
export function Title({ children }: { children: string }) {
  const [start, end] = split(children);
  return (
    <>
      {start.split(/(\bgit -\w+)/).map((part, i) =>
        i % 2 ? (
          <span className="nb" key={part}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
      {end ? <span className="nb">{end}</span> : null}
    </>
  );
}
