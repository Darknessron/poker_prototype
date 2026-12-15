"""Regression checks for the preview's shared chip journal (standard library only)."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import tempfile
import unittest

from ledger import Conflict, Ledger


class LedgerTest(unittest.TestCase):
    def setUp(self):
        path = tempfile.TemporaryDirectory()
        self.addCleanup(path.cleanup)
        self.db = Path(path.name) / 'test.sqlite3'
        self.ledger = Ledger(self.db)
        self.initial = self.ledger.request()
        self.player = 'RR-1001'
        self.other = 'RR-1142'

    def balances(self):
        amounts = {}
        for row in self.ledger.request()['events']:
            if row['type'] == 'cancel':
                continue
            source, target = row['from'], row['to']
            if source != 'system':
                amounts[source] -= row['amount']
            amounts[target] = amounts.get(target, 0) + row['amount']
            self.assertGreaterEqual(min(amounts.values()), 0)
            self.assertEqual(sum(amounts.values()), 1_000_000_000)
        return amounts

    def payment(self):
        return {'epoch': self.initial['epoch'], 'type': 'buy', 'requestId': 'counter1',
                'from': 'studio', 'to': self.player, 'actor': '林文', 'amount': 3000, 'before': 999728500,
                'orderId': 'CH-20261215-009', 'order': {
                    'id': 'CH-20261215-009', 'at': '2026-12-15T00:00:00Z', 'clubId': 'studio',
                    'playerId': self.player, 'amount': '3000', 'currency': 'HKD', 'chips': '3000',
                    'history': [{'status': 'unpaid'}]}}

    def send(self):
        return {'epoch': self.initial['epoch'], 'type': 'send', 'requestId': 'transfer1',
                'from': self.player, 'to': self.other, 'amount': 2000, 'orderId': '', 'before': 12800}

    def test_post_once_and_reopen(self):
        start = self.balances()
        self.assertEqual(start[self.player], 12800)
        pay = self.payment()
        self.ledger.request(command=pay)
        self.ledger = Ledger(self.db)
        self.ledger.request(command=pay)
        with self.assertRaisesRegex(Conflict, 'duplicate'):
            self.ledger.request(command={**pay, 'requestId': 'counter2'})
        after = self.balances()
        self.assertEqual(after['studio'], start['studio'] - 3000)
        self.assertEqual(after[self.player], 15800)
        with self.assertRaisesRegex(Conflict, 'stale'):
            self.ledger.request(self.player, command=self.send())

    def test_stock_changed_after_confirmation_opened(self):
        pay = self.payment()
        self.ledger.request(command=pay)
        other = 'CH-20261215-010'
        other_order = {**pay['order'], 'id':other}
        with self.assertRaisesRegex(Conflict, 'stale'):
            self.ledger.request(command={**pay, 'orderId':other, 'order':other_order, 'requestId':'counter3'})
        self.assertEqual(self.balances()['studio'], 999725500)

    def test_transfer_both_receipts(self):
        before = self.balances()
        send = self.send()
        first = self.ledger.request(self.player, command=send)
        second = self.ledger.request(self.player, command=send)
        self.assertEqual(first, second)
        credit = self.ledger.request(self.other)['events'][-1]
        self.assertEqual(first['events'][-1]['id'], credit['id'])
        self.assertTrue(all(self.player in (r['from'],r['to']) for r in first['events']))
        after = self.balances()
        self.assertEqual(after['studio'], before['studio'])
        self.assertEqual(after[self.player], 10800)
        self.assertEqual(after[self.other], 2000)

    def test_cancel_and_reset(self):
        start = self.balances()
        pay = self.payment()
        self.ledger.request(command={**pay, 'type':'cancel'})
        with self.assertRaises(Conflict):
            self.ledger.request(command=pay)
        self.assertEqual(self.balances(), start)
        self.ledger.request(command={'type':'reset', 'epoch': self.initial['epoch']})
        with self.assertRaisesRegex(Conflict, 'stale'):
            self.ledger.request(command=pay)

    def test_reject_bad_inputs(self):
        for update in [{'amount': v} for v in (0,-12,1.5,True,'5',12801)] + [
                {'to': self.player}, {'to':'unknown'}, {'from': self.other}, {'to':'studio'}]:
            with self.subTest(update=update), self.assertRaises(ValueError):
                self.ledger.request(self.player,command={**self.send(), **update})
        for command in [self.payment(), {'type':'reset', 'epoch': self.initial['epoch']}]:
            with self.assertRaises(ValueError):
                self.ledger.request(self.player, command=command)
        self.assertEqual(self.initial, self.ledger.request())

    def test_simultaneous_spending(self):
        def spend(i):
            try:
                self.ledger.request(self.player,command={**self.send(),'requestId':f'concurrent{i}','amount':10000})
                return True
            except Conflict:
                return False
        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertEqual(sum(pool.map(spend,range(2))), 1)
        self.assertEqual(self.balances()[self.player],2800)


if __name__ == '__main__':
    unittest.main()
