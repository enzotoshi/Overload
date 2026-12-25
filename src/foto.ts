// Corta a foto em um quadrado e reduz, para caber no armazenamento do navegador.
export async function reduzirFoto(arquivo: Blob, lado = 256) {
  const imagem = await createImageBitmap(arquivo)
  const corte = Math.min(imagem.width, imagem.height)
  const tela = document.createElement('canvas')
  tela.width = tela.height = lado
  tela.getContext('2d')!.drawImage(imagem, (imagem.width - corte) / 2, (imagem.height - corte) / 2, corte, corte, 0, 0, lado, lado)
  imagem.close()
  return tela.toDataURL('image/jpeg', 0.85)
}
