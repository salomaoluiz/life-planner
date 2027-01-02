import {
  bodyToDisplay,
  commentParts,
  displayToBody,
  insertMention,
  parseMentions,
  pushNames,
  renderComment,
  validateComment,
  visibleLength,
} from "./routineCommentText";

const names = { u2: "Ana" };

describe("parseMentions", () => {
  it("SHOULD list the ids of the tokens once AND in order", () => {
    expect(parseMentions("hi @{u2} and @{u3} and @{u2}")).toEqual(["u2", "u3"]);
  });

  it("SHOULD return an empty list for a text without tokens", () => {
    expect(parseMentions("plain @ text")).toEqual([]);
  });
});

describe("visibleLength", () => {
  it("SHOULD count a token as @ plus the name", () => {
    expect(visibleLength("@{u2}", names)).toBe(4);
  });

  it("SHOULD count an emoji as one character", () => {
    expect(visibleLength("a😀", names)).toBe(2);
  });

  it("SHOULD count an unknown token as the former label", () => {
    expect(visibleLength("@{x}", names, "Ex")).toBe(3);
  });

  it("SHOULD trim the text first", () => {
    expect(visibleLength("  ab  ", names)).toBe(2);
  });
});

describe("validateComment", () => {
  it("SHOULD refuse an empty text", () => {
    expect(validateComment("  ", names)).toBe("EMPTY");
  });

  it("SHOULD refuse more than 500 visible characters", () => {
    expect(validateComment("a".repeat(501), names)).toBe("TOO_LONG");
    expect(validateComment("a".repeat(500), names)).toBeNull();
  });

  it("SHOULD refuse more than 10 lines", () => {
    expect(validateComment("a\n".repeat(10) + "b", names)).toBe(
      "TOO_MANY_LINES",
    );
  });
});

describe("renderComment", () => {
  it("SHOULD render the names AND the former label for an unknown or null id", () => {
    expect(
      renderComment("@{u2} @{u9} @{u8}", { ...names, u8: null }, "Ex-membro"),
    ).toBe("@Ana @Ex-membro @Ex-membro");
  });
});

describe("commentParts", () => {
  it("SHOULD split the text around the mentions", () => {
    expect(commentParts("hi @{u2}, ok", names, "Ex")).toEqual([
      { mention: false, text: "hi " },
      { mention: true, text: "@Ana" },
      { mention: false, text: ", ok" },
    ]);
  });
});

describe("insertMention", () => {
  it("SHOULD replace the typed @ and the partial name by the name", () => {
    expect(insertMention("hi @An", 6, { id: "u2", name: "Ana" })).toEqual({
      cursor: 8,
      text: "hi @Ana ",
    });
  });

  it("SHOULD insert at the cursor when nothing was typed", () => {
    expect(insertMention("hi ", 3, { id: "u2", name: "Ana" }).text).toBe(
      "hi @Ana ",
    );
  });
});

describe("bodyToDisplay AND displayToBody", () => {
  const all = { u2: "Ana", u3: "Ana Maria", u9: null };

  it("SHOULD render the names AND bring the tokens back after an edit", () => {
    const body = "@{u2} and @{u3} and @{u9}!";
    const display = bodyToDisplay(body, all, "Ex-membro");

    expect(display).toBe("@Ana and @Ana Maria and @Ex-membro!");
    expect(
      displayToBody({
        display: `${display} ok`,
        formerLabel: "Ex-membro",
        names: all,
        previousBody: body,
      }),
    ).toBe("@{u2} and @{u3} and @{u9}! ok");
  });

  it("SHOULD leave an @name that is not a mention of the body as plain text", () => {
    expect(
      displayToBody({
        display: "@Ana",
        formerLabel: "Ex",
        names: { u2: "Ana" },
        previousBody: "",
      }),
    ).toBe("@Ana");
  });

  it("SHOULD tokenize a mention added by the picker", () => {
    expect(
      displayToBody({
        added: [{ id: "u2", name: "Ana" }],
        display: "hi @Ana ",
        formerLabel: "Ex",
        names: {},
        previousBody: "hi ",
      }),
    ).toBe("hi @{u2} ");
  });

  it("SHOULD not read a longer name as a shorter mention", () => {
    expect(
      displayToBody({
        display: "@Anabel",
        formerLabel: "Ex",
        names: { u2: "Ana" },
        previousBody: "@{u2}",
      }),
    ).toBe("@Anabel");
  });
});

describe("pushNames", () => {
  const members = [
    { id: "me", name: "Me" },
    { id: "u2", name: "Ana" },
    { id: "u3", name: "Bruno" },
  ];

  it("SHOULD list the mentioned and the owner without the viewer", () => {
    expect(
      pushNames({
        meId: "me",
        members,
        mentions: ["u2", "me"],
        ownerUserId: "u3",
      }),
    ).toEqual(["Ana", "Bruno"]);
  });

  it("SHOULD not repeat an owner that is mentioned", () => {
    expect(
      pushNames({ meId: "me", members, mentions: ["u2"], ownerUserId: "u2" }),
    ).toEqual(["Ana"]);
  });
});
