"""Writes the two frozen case manifests for the BER validation (development and held-out).

The manifests hold INPUTS only. No expected value is in them. They are written once, before any production result is compared with
them; the SHA-256 of each file is recorded in validation/cases/ber/SHA256SUMS and again in every run's metadata, and the runner refuses
to run if a manifest no longer matches its digest.

Held-out rule (manuscript Appendix B, section F): the held-out manifest is evaluated against a frozen revision. If a held-out case is used to
change the code, that case becomes development evidence and is replaced by a new one, with the old one kept and labelled.

Run:  python build_manifests.py <output-directory>
"""
import json, sys, os

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
N = 100000
ALPHA = 0.05


def dump(name, obj):
    path = os.path.join(OUT, name)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, indent=1, sort_keys=True, ensure_ascii=False)
        f.write('\n')
    return path


def theory_cases(prefix, dbs, degs):
    return [{'id': f"{prefix}-{('m' if db < 0 else '')}{abs(db):g}dB-{('m' if deg < 0 else '')}{abs(deg):g}deg".replace('.', 'p'),
             'ebn0_db': db, 'phase_deg': deg} for db in dbs for deg in degs]


# ---------------------------------------------------------------------------------------------------------------------------------
development = {
    'schema_version': 'commslab.ber.manifest/1',
    'manifest_id': 'BER-DEV-1',
    'role': 'development',
    'description': 'Cases used to build and debug the BER model, the one-sided bounds and the comparison runner. Inputs only.',
    'conventions': {
        'ebn0': 'Eb/N0 in dB; gamma = 10^(dB/10); bipolar symbols s = +-1, Eb = 1; real decision-noise variance sigma^2 = 1/(2 gamma)',
        'phase': 'constant phase offset at the decision input in DEGREES; y = s cos(phi) + noise; hard decision sign(y), sign(0) = +1',
        'p': 'theoretical bit-error probability p = 0.5 erfc(sqrt(gamma) cos(phi)) = Phi(-sqrt(2 gamma) cos(phi))',
        'bound': 'one-sided upper confidence bound at confidence 1 - alpha, z = Phi^-1(1 - alpha); NOT two-sided, NOT z = 1.96',
        'N': 'independent decisions per block (denominator = all evaluated decisions)',
    },
    'N': N,
    'alpha': ALPHA,
    'cases': {
        # BER-01: original Appendix A, 4 SNR values, 100 blocks of 100,000 decisions and 100,000 binomial block draws
        'appendix_a': [
            {'id': f'ORIG-{db}dB', 'ebn0_db': db, 'phase_deg': 0, 'N': N, 'blocks': 100, 'binomial_draws': 100000,
             'pooled_level': 0.999, 'empty_fraction_tolerance': 0.006,
             'script_seed': 2027, 'master_seed': 20270000 + i}
            for i, db in enumerate([0, 4, 8, 10])],
        # BER-01 / BER-02: the 21 extended cells
        'extended': [
            {'id': f'EXT-{db}dB-{deg}deg', 'ebn0_db': db, 'phase_deg': deg, 'N': N, 'confidence': 1 - ALPHA,
             'blocks': 100, 'master_seed': 20270100 + i}
            for i, (db, deg) in enumerate([(db, deg) for db in range(6, 13) for deg in (0, 15, 30)])],
        # BER-01: theory grid, including edge angles and saturation at both ends
        'theory': theory_cases('TH', [-20, -10, 0, 4, 8, 10, 12, 20, 30, 40], [-30, 0, 15, 30, 60, 90, 120, 180]),
        # BER-02: one-sided bounds, explicit (k, N, confidence) rows
        'upper_bounds': [
            {'id': f'UB-k{k}-N{n}-c{c}', 'k': k, 'N': n, 'confidence': c}
            for n in (100000, 1000, 10, 1) for k in (0, 1, 2, 3, 5, 10, 35, 100, 1000, 50000, 99999, 100000) if k <= n
            for c in (0.9, 0.95, 0.99)],
        # BER-02: design sizes. 'target' rows give N_min for a zero-count upper bound; 'detect' rows give N_detect at a true p.
        'sizing': {
            'targets': [1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-9],
            'confidences': [0.9, 0.95, 0.99],
            'detect_p': [1e-9, 1e-6, 1e-5, 3.872108215522035e-06, 1e-3, 0.01, 0.1, 0.5, 0.9, 1.0],
            'detect_confidences': [0.9, 0.95, 0.99],
        },
        # BER-03: deterministic bit and noise fixtures for the sign-decision path (exact comparison)
        'bit_fixtures': [
            {'id': f'BIT-{i}', 'ebn0_db': db, 'phase_deg': deg, 'symbols': 1000, 'numpy_seed': 7100 + i}
            for i, (db, deg) in enumerate([(0, 0), (4, 0), (4, 30), (8, 0), (10, 0), (10, 15), (10, 90), (6, -30), (-3, 120), (12, 180)])],
        # BER-02: stress, an empty block at a high SNR
        'stress': [
            {'id': 'STRESS-12dB-0deg', 'ebn0_db': 12, 'phase_deg': 0, 'N': N, 'observed_errors': 0, 'confidence': 1 - ALPHA},
            {'id': 'STRESS-11dB-0deg', 'ebn0_db': 11, 'phase_deg': 0, 'N': N, 'observed_errors': 0, 'confidence': 1 - ALPHA}],
    },
}

# ---------------------------------------------------------------------------------------------------------------------------------
heldout = {
    'schema_version': 'commslab.ber.manifest/1',
    'manifest_id': 'BER-HELDOUT-1',
    'role': 'heldout',
    'description': 'Withheld from development. Evaluate once against a frozen revision. If a case here is used to change code it becomes development evidence and is replaced (the old entry is kept and labelled).',
    'conventions': development['conventions'],
    'N': N,
    'alpha': ALPHA,
    'cases': {
        # interior valid points that are not on the development grid
        'extended': [
            {'id': 'HO-EXT-8p5dB-22p5deg', 'ebn0_db': 8.5, 'phase_deg': 22.5, 'N': N, 'confidence': 1 - ALPHA, 'blocks': 100, 'master_seed': 20270900},
            {'id': 'HO-EXT-9p5dB-10deg', 'ebn0_db': 9.5, 'phase_deg': 10, 'N': N, 'confidence': 1 - ALPHA, 'blocks': 100, 'master_seed': 20270901},
            {'id': 'HO-EXT-11p5dB-45deg', 'ebn0_db': 11.5, 'phase_deg': 45, 'N': N, 'confidence': 1 - ALPHA, 'blocks': 100, 'master_seed': 20270902},
            {'id': 'HO-EXT-5dB-0deg', 'ebn0_db': 5, 'phase_deg': 0, 'N': N, 'confidence': 1 - ALPHA, 'blocks': 100, 'master_seed': 20270903},
            {'id': 'HO-EXT-10dB-0deg-repeat', 'ebn0_db': 10, 'phase_deg': 0, 'N': N, 'confidence': 1 - ALPHA, 'blocks': 100, 'master_seed': 20270904,
             'note': 'repeated control: the same cell as EXT-10dB-0deg with a different seed schedule'}],
        'theory': theory_cases('HOTH', [-5, 2.5, 6.5, 9.25, 13.5, 25], [-75, 5, 22.5, 45, 89.9, 90.1, 135, 179.9]),
        'upper_bounds': [
            {'id': 'HO-UB-k7-N12345-c0p975', 'k': 7, 'N': 12345, 'confidence': 0.975},
            {'id': 'HO-UB-k0-N299572-c0p95', 'k': 0, 'N': 299572, 'confidence': 0.95},
            {'id': 'HO-UB-k0-N299571-c0p95', 'k': 0, 'N': 299571, 'confidence': 0.95},
            {'id': 'HO-UB-k1-N2-c0p95', 'k': 1, 'N': 2, 'confidence': 0.95},
            {'id': 'HO-UB-k99-N100-c0p8', 'k': 99, 'N': 100, 'confidence': 0.8},
            {'id': 'HO-UB-k2500-N1000000-c0p9999', 'k': 2500, 'N': 1000000, 'confidence': 0.9999}],
        'sizing': {
            'targets': [2.5e-5, 1e-5],
            'confidences': [0.95],
            'detect_p': [2e-7, 0.25, 3.0e-6],
            'detect_confidences': [0.95, 0.999],
        },
        'bit_fixtures': [
            {'id': 'HO-BIT-0', 'ebn0_db': 5, 'phase_deg': 45, 'symbols': 1000, 'numpy_seed': 7900},
            {'id': 'HO-BIT-1', 'ebn0_db': 10, 'phase_deg': 270, 'symbols': 1000, 'numpy_seed': 7901}],
        # malformed inputs that must be rejected, never turned into a number. 'expect' is the decision, not a value.
        'malformed': [
            {'id': 'HO-BAD-N0', 'call': 'upper_bound', 'args': {'k': 0, 'N': 0, 'confidence': 0.95}, 'expect': 'reject'},
            {'id': 'HO-BAD-Nneg', 'call': 'upper_bound', 'args': {'k': 0, 'N': -5, 'confidence': 0.95}, 'expect': 'reject'},
            {'id': 'HO-BAD-Nfrac', 'call': 'upper_bound', 'args': {'k': 0, 'N': 1.5, 'confidence': 0.95}, 'expect': 'reject'},
            {'id': 'HO-BAD-kneg', 'call': 'upper_bound', 'args': {'k': -1, 'N': 100, 'confidence': 0.95}, 'expect': 'reject'},
            {'id': 'HO-BAD-kgtN', 'call': 'upper_bound', 'args': {'k': 101, 'N': 100, 'confidence': 0.95}, 'expect': 'reject'},
            {'id': 'HO-BAD-kfrac', 'call': 'upper_bound', 'args': {'k': 2.5, 'N': 100, 'confidence': 0.95}, 'expect': 'reject'},
            {'id': 'HO-BAD-conf0', 'call': 'upper_bound', 'args': {'k': 1, 'N': 100, 'confidence': 0}, 'expect': 'reject'},
            {'id': 'HO-BAD-conf1', 'call': 'upper_bound', 'args': {'k': 1, 'N': 100, 'confidence': 1}, 'expect': 'reject'},
            {'id': 'HO-BAD-confpct', 'call': 'upper_bound', 'args': {'k': 1, 'N': 100, 'confidence': 95}, 'expect': 'reject', 'note': 'a percentage given as a probability'},
            {'id': 'HO-BAD-confnan', 'call': 'upper_bound', 'args': {'k': 1, 'N': 100, 'confidence': 'NaN'}, 'expect': 'reject'},
            {'id': 'HO-BAD-phasenan', 'call': 'theory', 'args': {'ebn0_db': 10, 'phase_deg': 'NaN'}, 'expect': 'reject'},
            {'id': 'HO-BAD-phaseinf', 'call': 'theory', 'args': {'ebn0_db': 10, 'phase_deg': 'Infinity'}, 'expect': 'reject'},
            {'id': 'HO-BAD-ebn0nan', 'call': 'theory', 'args': {'ebn0_db': 'NaN', 'phase_deg': 0}, 'expect': 'reject'},
            {'id': 'HO-BAD-ebn0str', 'call': 'theory', 'args': {'ebn0_db': '10 dB', 'phase_deg': 0}, 'expect': 'reject', 'note': 'a string with a unit is ambiguous input'},
            {'id': 'HO-BAD-phaserad', 'call': 'theory', 'args': {'ebn0_db': 10, 'phase_deg': {'value': 0.5, 'unit': 'rad'}}, 'expect': 'reject', 'note': 'radians given where degrees are required'},
            {'id': 'HO-BAD-detect-p-gt1', 'call': 'detect', 'args': {'p': 1.5, 'confidence': 0.95}, 'expect': 'reject'},
            {'id': 'HO-BAD-detect-pneg', 'call': 'detect', 'args': {'p': -1e-6, 'confidence': 0.95}, 'expect': 'reject'},
            {'id': 'HO-BAD-run-bits0', 'call': 'run_block', 'args': {'ebn0_db': 10, 'phase_deg': 0, 'N': 0, 'seed': 1}, 'expect': 'reject'},
            {'id': 'HO-BAD-run-toomany', 'call': 'run_block', 'args': {'ebn0_db': 10, 'phase_deg': 0, 'N': 1e12, 'seed': 1}, 'expect': 'reject'}],
    },
}

print(dump('manifest-development.json', development))
print(dump('manifest-heldout.json', heldout))
