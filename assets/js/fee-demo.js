(() => {
  const get = id => document.getElementById(id);
  const demo = get('fee-demo');
  if (!demo) return;
  const discount = get('discount');
  const rate = get('rate');
  const money = cents => (cents / 100).toFixed(2) + ' 元';
  function render() {
    // Both sliders use whole units, so all intermediate amounts are integer cents.
    const d = Number(discount.value);
    const r = Number(rate.value);
    const net = (200 - d) * (100 + r);
    const gross = 200 * (100 + r) - d * 100;
    get('discount-value').textContent = d + ' 元';
    get('rate-value').textContent = r + '%';
    get('net-fee').textContent = money(net);
    get('gross-fee').textContent = money(gross);
    get('fee-result').textContent = gross === net
      ? '两种算法结果相同。' + (!d && !r ? '同时增加优惠和费率再试。' : !d ? '试着加一点优惠。' : '试着把费率调高。')
      : '错误算法多收了 ' + money(gross - net) + '，恰好等于 ' + d + ' 元优惠 × ' + r + '%。';
  }
  demo.addEventListener('input', render);
  get('reset-fee').addEventListener('click', () => {
    discount.value = '30';
    rate.value = '10';
    render();
  });
  render();
  demo.hidden = false;
})();
