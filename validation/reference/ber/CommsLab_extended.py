import numpy as np
from scipy.stats import norm,binom,beta
from scipy.special import erfc,ndtr
N=100000; z=norm.ppf(.95)
for db in range(6,13):
 for deg in [0,15,30]:
  g=10**(db/10); p=.5*erfc(np.sqrt(g)*np.cos(np.deg2rad(deg)))
  assert abs(p-ndtr(-np.sqrt(2*g)*np.cos(np.deg2rad(deg))))<1e-13
  k=np.arange(int(binom.ppf(1-1e-13,N,p))+1)
  mass=binom.pmf(k,N,p); assert mass.sum()>1-1e-10
  u=k/N
  wald=u+z*np.sqrt(u*(1-u)/N)
  wilson=(u+z*z/(2*N)+z*np.sqrt(u*(1-u)/N+z*z/(4*N*N)))/(1+z*z/N)
  exact=mass[binom.cdf(k,N,p)>=.05].sum()
  j=k[beta.ppf(.95,k+1,N-k)>=p][0]
  assert abs(exact-binom.sf(j-1,N,p))<1e-9
  require=np.ceil(np.log(.05)/np.log1p(-p))
  print(db,deg,N*p,mass[0],mass[wald>=p].sum(),
        mass[wilson>=p].sum(),exact,require)
