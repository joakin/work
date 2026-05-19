#!/usr/bin/env node

const fs = require("fs");
const yaml = require("js-yaml");
const ejs = require("ejs");
const { parse: md } = require("marked");

const root = __dirname + "/../";
const htmlPath = "static/cv/index.html";

const data = yaml.load(fs.readFileSync(root + "cv/cv.yaml", "utf8"));

fs.writeFileSync(
  root + htmlPath,
  ejs.render(
    fs.readFileSync(root + "cv/cv.ejs", "utf8"),
    Object.assign({ md }, data),
    {}
  )
);

console.log("Written " + htmlPath);
