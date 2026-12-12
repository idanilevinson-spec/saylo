import { describe, expect, it } from "vitest";
import { wordBankDistractors } from "./wordBankDistractors";

const d = (answer: string) => wordBankDistractors(answer.split(" "));

describe("wordBankDistractors", () => {
  it("offers the other form of be and the verb without -ing", () => {
    expect(d("is reading")).toEqual(["are", "read"]);
    expect(d("are watching")).toEqual(["is", "watch"]);
    expect(d("was talking")).toEqual(["were", "talk"]);
    expect(d("was cooking")).toEqual(["were", "cook"]);
  });

  it("undoubles, and skips a stem it can't be sure of", () => {
    expect(d("is running")).toEqual(["are", "run"]);
    expect(d("is making")).toEqual(["are"]);
  });

  it("offers the -ing form where an infinitive belongs", () => {
    expect(d("to buy")).toEqual(["buying"]);
    expect(d("to become")).toEqual(["becoming"]);
    expect(d("to have been")).toEqual(["having", "being"]);
    expect(d("to ask")).toEqual(["asking"]);
  });

  it("keeps a capital where the answer starts with one", () => {
    expect(d("There is")).toEqual(["It", "are"]);
  });

  it("covers the other answers in the bank", () => {
    expect(d("is going to")).toEqual(["are", "go"]);
    expect(d("didn't finish")).toEqual(["don't"]);
    expect(d("have lost")).toEqual(["has"]);
    expect(d("used to")).toEqual(["use"]);
  });

  it("never repeats a word of the answer, and stops at two", () => {
    expect(d("is are")).toEqual([]);
    expect(wordBankDistractors(["was", "is", "were"], 2)).toEqual(["are"]);
  });
});
