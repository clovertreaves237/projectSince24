// My Booking / Cancel Booking / Payment History: add bookings made on this device (Book A Ride).
// Stand-in for the backend's "my bookings" and "my payments" APIs. Payments stay PENDING (owner's decision).
(function () {
  var T = window.Taxica;
  if (!T) return;
  var esc = T.esc;
  var table = document.querySelector('[data-local-bookings]');
  if (!table) return;
  var mode = table.dataset.localBookings;      // "list" | "cancel" | "payments"
  var tbody = table.querySelector('tbody');
  var METHOD = { mobile_money: 'Mobile Money', debit_card: 'Debit Card', credit_card: 'Credit Card' };

  function fmt(iso, br) {
    var d = new Date(iso);
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) + (br ? ' <br> ' : ', ') +
      d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }
  function payText(b) { return 'Payment pending' + (b.payment && b.payment.method ? ' · ' + (METHOD[b.payment.method] || b.payment.method) : ''); }

  function bookingRow(b) {
    var car = '<td><div class="car-info"><img src="img/placeholders/car-placeholder.svg" alt="">' +
      '<div class="image-content"><h6>' + esc(b.vehicle || 'Vehicle to be confirmed') + ' <br> Booking ID : ' + esc(b.id) + '</h6>' +
      '<span class="device-tag">This device</span></div></div>' +
      '<small class="trip-line">' + esc(b.pickup.name) + ' → ' + esc(b.dropoff.name) + ' · ' + esc(b.driverName) + '</small></td>';
    var when = '<td><h6>' + fmt(b.when, true) + '</h6></td>';
    var price = '<td><span class="status-badge status-pending">' + esc(payText(b)) + '</span></td>';
    var status = '<td><span class="status-badge status-' + b.status + '">' + (b.status === 'upcoming' ? 'Upcoming' : 'Canceled') + '</span></td>';
    var action = mode === 'cancel'
      ? '<td><button type="button" class="cancel-btn" data-cancel="' + esc(b.id) + '">Cancel</button></td>'
      : '<td><a class="eye" href="bookaride.html" aria-label="Book again"><i class="fa fa-repeat" aria-hidden="true"></i></a></td>';
    return '<tr class="local-booking">' + car + when + price + status + action + '</tr>';
  }
  function paymentRow(b) {
    return '<tr class="local-booking"><th scope="row">' + esc(b.id) + ' <span class="device-tag">This device</span></th>' +
      '<td>' + fmt(b.createdAt) + '</td>' +
      '<td>To be set (' + esc(T.data.currency) + ')</td>' +
      '<td><span class="status-badge status-pending">Pending' + (b.payment && b.payment.method ? ' · ' + esc(METHOD[b.payment.method] || b.payment.method) : '') + '</span>' +
      (b.status === 'canceled' ? ' <small>(booking canceled)</small>' : '') + '</td></tr>';
  }

  function render() {
    tbody.querySelectorAll('.local-booking').forEach(function (r) { r.remove(); });
    var list = T.bookings.list().filter(function (b) { return mode !== 'cancel' || b.status === 'upcoming'; });
    tbody.insertAdjacentHTML('afterbegin', list.map(mode === 'payments' ? paymentRow : bookingRow).join(''));
  }

  // Cancel needs two taps (no pop-up dialogs)
  tbody.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-cancel]');
    if (!btn) return;
    if (!btn.classList.contains('is-confirming')) {
      btn.classList.add('is-confirming');
      btn.textContent = 'Tap again to cancel';
      setTimeout(function () { if (btn.isConnected) { btn.classList.remove('is-confirming'); btn.textContent = 'Cancel'; } }, 4000);
      return;
    }
    T.bookings.cancel(btn.dataset.cancel);
    var status = document.getElementById('cancel-status');
    if (status) { status.textContent = 'Booking ' + btn.dataset.cancel + ' cancelled (on this device only).'; status.className = 'form-status is-success'; }
    render();
  });

  render();
})();
