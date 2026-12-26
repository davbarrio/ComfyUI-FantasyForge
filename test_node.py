import unittest
from __init__ import FantasyForge, NEG

class Tests(unittest.TestCase):
    def test_prompts(self):
        node = FantasyForge()
        for seed in range(1000):
            p, n = node.generate(seed)
            self.assertEqual((p,n), node.generate(seed))
            self.assertEqual(n, NEG)
            self.assertEqual(p.split(",")[0], node.generate(seed, estilo="Óleo")[0].split(",")[0])
            self.assertTrue(p)

    def test_controls(self):
        node = FantasyForge()
        for world in node.INPUT_TYPES()["required"]["mundo"][0]:
            p,n = node.generate(1, world, "Cine", extra="red moon", negativo="")
            self.assertTrue(p.endswith("red moon"))
            self.assertIn("cinematic",p)
            self.assertEqual(n,"")

if __name__ == "__main__":
    unittest.main()
