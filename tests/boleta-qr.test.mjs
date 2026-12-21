import test from "node:test";
import assert from "node:assert/strict";
import QRCode from "qrcode";
import sharp from "sharp";
import zxing from "@zxing/library";
import { javierTicketUrl, verificationQrOptions } from "../lib/boleta-qr.ts";

const empresa = "z6D7TmXDOdu2At3H4Tqy";
const proyecto = empresa + "_gran_combo_dorado";
const boleta = "11223344-5555-4666-8777-888899990000";

test("QR de verificación usa la página externa y el identificador de boleta", async () => {
  const url = javierTicketUrl(empresa, proyecto, boleta);
  const expected = `https://javiertoyotas.com/boleta?id=${empresa}&proyecto=${proyecto}&numero=${boleta}`;
  assert.equal(url, expected);
  const image = await QRCode.toBuffer(url, verificationQrOptions);
  const {data, info} = await sharp(image).resize(285).greyscale().raw().toBuffer({resolveWithObject:true});
  const source = new zxing.RGBLuminanceSource(new Uint8ClampedArray(data), info.width, info.height);
  const bitmap = new zxing.BinaryBitmap(new zxing.HybridBinarizer(source));
  assert.equal(new zxing.QRCodeReader().decode(bitmap).getText(), expected);
});

test("Sin identificación completa o para otra empresa no usa el dominio de Javier", () => {
  assert.equal(javierTicketUrl("otra", proyecto, boleta), null);
  assert.equal(javierTicketUrl(empresa, proyecto, null), null);
});
