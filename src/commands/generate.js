import fs from "node:fs/promises";
import path from "node:path";

import {Args, Command, Flags} from "@oclif/core";

import {generatePdf, safeFilename} from "../render.js";

export default class Generate extends Command {
  static description = "Generate a PDF from a JSON payload.";

  static examples = [
    "<%= config.bin %> <%= command.id %> --input payload.json --output invoice.pdf",
  ];

  static flags = {
    input: Flags.string({
      char: "i",
      description: "Path to JSON payload file.",
      required: true,
    }),
    output: Flags.string({
      char: "o",
      description: "Output PDF path.",
    }),
  };

  static args = {
    outputArg: Args.string({
      description: "Optional output PDF path.",
      required: false,
    }),
  };

  async run() {
    const {args, flags} = await this.parse(Generate);
    const payload = JSON.parse(await fs.readFile(flags.input, "utf8"));
    const output = path.resolve(flags.output || args.outputArg || safeFilename(payload.filename));

    await fs.mkdir(path.dirname(output), {recursive: true});
    await generatePdf(payload, output);
    this.log(output);
  }
}
