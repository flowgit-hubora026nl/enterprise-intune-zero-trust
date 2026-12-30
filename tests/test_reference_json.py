"""Portable preflight checks. No PowerShell or tenant connection needed.

These checks validate bundled example JSON only, not the live Microsoft Graph API.
"""
from pathlib import Path
import json
import unittest
import uuid

ROOT = Path(__file__).resolve().parents[1]


def load_json(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))


class ReferencePayloadTests(unittest.TestCase):
    def test_examples_are_valid_json(self):
        for path in ROOT.glob('**/*.json'):
            self.assertIsInstance(json.loads(path.read_text(encoding='utf-8')), dict)

    def test_compliance_policy_is_pilot_and_unassigned(self):
        policy = load_json('policies/windows-compliance.example.json')
        self.assertIn('PILOT', policy['displayName'])
        self.assertNotIn('assignments', policy)
        self.assertTrue(policy['storageRequireEncryption'])
        self.assertTrue(policy['bitLockerEnabled'])
        self.assertTrue(policy['secureBootEnabled'])
        self.assertGreater(len(policy['scheduledActionsForRule']), 0)

    def test_ca_policy_is_report_only_and_emergency_excluded(self):
        policy = load_json('policies/conditional-access.example.json')
        self.assertEqual('enabledForReportingButNotEnforced', policy['state'])
        users = policy['conditions']['users']
        self.assertNotIn('All', users['includeGroups'])
        self.assertEqual(1, len(users['includeGroups']))
        self.assertGreaterEqual(len(users['excludeUsers']), 1)
        self.assertNotEqual(users['excludeUsers'][0], users['includeGroups'][0])
        uuid.UUID(users['excludeUsers'][0])
        uuid.UUID(users['includeGroups'][0])
        self.assertEqual(['compliantDevice'], policy['grantControls']['builtInControls'])

    def test_no_access_secrets_in_json(self):
        sensitive_keys = {'clientSecret', 'accessToken', 'refreshToken', 'password'}
        for path in ROOT.glob('**/*.json'):
            document = load_json(path)
            self.assertTrue(sensitive_keys.isdisjoint(document.keys()), str(path))


if __name__ == '__main__':
    unittest.main()
