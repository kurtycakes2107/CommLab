import numpy as np
from scipy.special import erfc
from scipy.stats import binom
rng = np.random.default_rng(2027)
N = 100000
for db in [0,4,8,10]:
    g = 10**(db/10)
    p = erfc(np.sqrt(g))/2
    z = (1-p)**N
    k = 0
    for _ in range(100):
        k += (rng.standard_normal(N)<-np.sqrt(2*g)).sum()
    lo,hi = binom.interval(.999,N*100,p)
    print(db,p,k,lo,hi,z)
    assert lo<=k<=hi
    runs = rng.binomial(N,p,100000)
    print((runs==0).mean(),abs((runs==0).mean()-z))
    assert abs((runs==0).mean()-z)<.006
